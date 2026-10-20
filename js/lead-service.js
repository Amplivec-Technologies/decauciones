import { LEAD_CONFIG } from "./config/leads.js";
import { PRODUCT_CONFIG } from "./config/product.js";
import { PROVINCES } from "./config/provinces.js";
import { formatCurrency } from "./currency.js";
import { calculateQuote } from "./quote-calculation.js";
import { validateLead } from "./lead-validation.js";

function isWebDestination(value) {
	if (typeof value !== "string" || !value.trim()) {
		return false;
	}

	if (value.startsWith("/") && !value.startsWith("//") && !value.includes("\\")) {
		return true;
	}

	try {
		const url = new URL(value);
		return url.protocol === "https:" && !url.username && !url.password;
	} catch {
		return false;
	}
}

export function isLeadSubmissionAvailable(endpoint) {
	return isWebDestination(endpoint);
}

export function serializeQuote(quote) {
	const checkedQuote = calculateQuote(quote.inputs);
	const province = PROVINCES.find((item) => item.code === checkedQuote.inputs.province);
	const rooms = PRODUCT_CONFIG.roomCategories.find((category) => category.value === checkedQuote.inputs.rooms);
	const cashPaymentLabel = `Pago de contado (${checkedQuote.paymentDiscountPercent}% de descuento)`;

	return {
		"Alquiler mensual": formatCurrency(checkedQuote.inputs.rentCents),
		"Expensas mensuales": formatCurrency(checkedQuote.inputs.expensesCents),
		"Duración del contrato": `${checkedQuote.durationMonths} meses`,
		"Provincia / ubicación": province.name,
		"Ambientes": rooms.label,
		"Costo total de la caución": formatCurrency(checkedQuote.premiumCents),
		[cashPaymentLabel]: formatCurrency(checkedQuote.discountedPremiumCents),
	};
}

export async function submitLead(endpoint, raw, audience, quote, signal, config = LEAD_CONFIG) {
	if (!isLeadSubmissionAvailable(endpoint)) {
		return { status: "unavailable" };
	}

	const validation = validateLead(raw, audience, true);

	if (!validation.valid) {
		throw new Error("Revisá los datos de contacto antes de enviar la consulta.");
	}

	if (audience === "tenant" && !quote) {
		throw new Error("Volvé a calcular tu caución antes de enviar la consulta.");
	}

	const payload = {
		"Tipo de consulta": audience === "tenant" ? "Inquilino" : "Inmobiliaria / profesional",
		"Nombre y apellido": validation.values.fullName,
		...(validation.values.dni ? { "DNI/CUIT": validation.values.dni } : {}),
		"Celular": validation.values.phone,
		email: validation.values.email,
		"Lectura de términos de uso y políticas de privacidad": "Sí",
		...(audience === "tenant" ? serializeQuote(quote) : {}),
	};

	const controller = new AbortController();
	const abortRequest = () => controller.abort();

	if (signal?.aborted) {
		controller.abort();
	} else {
		signal?.addEventListener("abort", abortRequest, { once: true });
	}

	const timeout = setTimeout(abortRequest, config.requestTimeoutMs);

	try {
		const response = await fetch(endpoint, {
			method: "POST",
			headers: { "Content-Type": "application/json", "Accept": "application/json" },
			credentials: "omit",
			cache: "no-store",
			referrerPolicy: "no-referrer",
			signal: controller.signal,
			body: JSON.stringify(payload),
		});

		if (!response.ok) {
			throw new Error("No se confirmó la recepción de la consulta. Intentá nuevamente.");
		}

		return { status: "received" };
	} finally {
		clearTimeout(timeout);
		signal?.removeEventListener("abort", abortRequest);
	}
}
