import { LEAD_CONFIG } from "./config/leads.js";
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

export function isLeadSubmissionAvailable(config = LEAD_CONFIG) {
	return isWebDestination(config.endpoint) && isWebDestination(config.privacyUrl) &&
		typeof config.consentText === "string" && config.consentText.trim().length > 0;
}

export function serializeQuote(quote) {
	const checkedQuote = calculateQuote(quote.inputs);

	return {
		rentCents: checkedQuote.inputs.rentCents.toString(),
		expensesCents: checkedQuote.inputs.expensesCents.toString(),
		durationMonths: checkedQuote.durationMonths,
		province: checkedQuote.inputs.province,
		rooms: checkedQuote.inputs.rooms,
		premiumCents: checkedQuote.premiumCents.toString(),
		discountedPremiumCents: checkedQuote.discountedPremiumCents.toString(),
	};
}

export async function submitLead(raw, audience, quote, signal, config = LEAD_CONFIG) {
	if (!isLeadSubmissionAvailable(config)) {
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
		schemaVersion: 1,
		audience,
		contact: validation.values,
		quote: audience === "tenant" ? serializeQuote(quote) : null,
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
		const response = await fetch(config.endpoint, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			credentials: "omit",
			cache: "no-store",
			referrerPolicy: "no-referrer",
			signal: controller.signal,
			body: JSON.stringify(payload),
		});

		if (!response.ok) {
			throw new Error("No se confirmó la recepción de la consulta. Intentá nuevamente.");
		}

		const receipt = await response.json();

		if (receipt?.received !== true || typeof receipt.reference !== "string" || !receipt.reference.trim()) {
			throw new Error("No se confirmó la recepción de la consulta. Intentá nuevamente.");
		}

		return { status: "received", reference: receipt.reference };
	} finally {
		clearTimeout(timeout);
		signal?.removeEventListener("abort", abortRequest);
	}
}
