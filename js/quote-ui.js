import { CONTRACT_TERMS, PRODUCT_CONFIG } from "./config/product.js";
import { PROVINCES } from "./config/provinces.js";
import { formatCurrency, formatMoneyInput, parseMoneyToCents } from "./currency.js";
import { validateQuote } from "./quote-validation.js";
import { calculateQuote } from "./quote-calculation.js";

export function initQuote() {
	const form = document.querySelector("#quote-form");

	if (!form) {
		return;
	}

	if (form.dataset.initialized) {
		return;
	}

	const result = document.querySelector("#quote-result");
	const title = document.querySelector("#result-title");
	const status = document.querySelector("#form-status");
	const staleNotice = document.querySelector("#stale-notice");
	const summary = document.querySelector("#result-summary");
	const durationOptions = document.querySelector("#duration-options");
	const paymentOptions = document.querySelector("#payment-options");
	const paymentPrices = document.querySelectorAll("[data-payment-price]");
	const provinceSelect = form.elements.namedItem("province");
	const roomsSelect = form.elements.namedItem("rooms");
	const fieldNames = ["rent", "expenses", "duration", "province", "rooms"];

	CONTRACT_TERMS.forEach((months) => {
		const wrapper = document.createElement("div");
		wrapper.className = "duration-option";
		const input = document.createElement("input");

		Object.assign(input, {
			type: "radio",
			name: "duration",
			value: String(months),
			id: `duration-${months}`,
			required: true,
		});

		input.setAttribute("aria-describedby", "duration-error");
		const label = document.createElement("label");
		label.htmlFor = input.id;
		label.textContent = `${months} meses`;
		wrapper.append(input, label);
		durationOptions.append(wrapper);
	});

	PROVINCES.forEach((province) => {
		provinceSelect.add(new Option(province.name, province.code));
	});

	PRODUCT_CONFIG.roomCategories.forEach((category) => {
		roomsSelect.add(new Option(category.label, category.value));
	});

	function setFieldError(name, message) {
		form.querySelectorAll(`[name="${name}"]`).forEach((input) => {
			if (message) {
				input.setAttribute("aria-invalid", "true");
			} else {
				input.removeAttribute("aria-invalid");
			}
		});

		const error = document.getElementById(`${name}-error`);
		error.textContent = message || "";
		error.hidden = !message;
	}

	function getValidation() {
		return validateQuote(Object.fromEntries(new FormData(form)));
	}

	function announce(message, tone = "info") {
		status.dataset.tone = tone;
		status.textContent = message;
	}

	function renderResult(quote) {
		const province = PROVINCES.find((item) => item.code === quote.inputs.province);
		const rooms = PRODUCT_CONFIG.roomCategories.find((category) => category.value === quote.inputs.rooms);

		const rows = [
			["Alquiler mensual", formatCurrency(quote.inputs.rentCents)],
			["Expensas mensuales", formatCurrency(quote.inputs.expensesCents)],
			["Duración", `${quote.durationMonths} meses`],
			["Provincia", province.name],
			["Ambientes", rooms.label],
		];

		summary.replaceChildren(...rows.map(([label, value]) => {
			const item = document.createElement("div");
			const term = document.createElement("dt");
			const description = document.createElement("dd");
			term.textContent = label;
			description.textContent = value;
			item.append(term, description);
			return item;
		}));

		title.textContent = "Costo de la caución";
		document.querySelector("#result-price").textContent = formatCurrency(quote.premiumCents);

		document.querySelector("#transfer-discount-label").textContent =
			`${quote.paymentDiscountPercent}% OFF con transferencia — sin tope`;

		document.querySelector("#cash-discount-label").textContent =
			`${quote.paymentDiscountPercent}% OFF en efectivo — sin tope`;

		paymentPrices.forEach((element) => {
			element.textContent = `(${formatCurrency(quote.discountedPremiumCents)})`;
		});

		paymentOptions.hidden = false;
		result.hidden = false;
		result.dataset.stale = "false";
		staleNotice.hidden = true;

		announce(
			`Costo de la caución: ${formatCurrency(quote.premiumCents)} para ${quote.durationMonths} meses. ` +
			`Con transferencia, billetera virtual o efectivo: ${formatCurrency(quote.discountedPremiumCents)}.`,
			"success"
		);

		title.focus({ preventScroll: true });
		result.scrollIntoView({ block: "nearest", behavior: "instant" });
	}

	function markStale() {
		if (result.hidden) {
			return;
		}

		if (result.dataset.stale === "true") {
			return;
		}

		result.dataset.stale = "true";
		title.textContent = "Cotización anterior · datos modificados";
		staleNotice.hidden = false;
		paymentOptions.hidden = true;
		announce("Cambiaste los datos. Volvé a cotizar para actualizar el resultado.");
	}

	form.addEventListener("submit", (event) => {
		event.preventDefault();
		const validation = getValidation();

		fieldNames.forEach((name) => {
			setFieldError(name, validation.errors[name]);
		});

		if (!validation.valid) {
			markStale();
			const count = Object.keys(validation.errors).length;
			const fieldDescription = count === 1 ? "el campo señalado" : `los ${count} campos señalados`;
			announce(`Revisá ${fieldDescription} para cotizar.`, "error");
			form.querySelector('[aria-invalid="true"]')?.focus();
			return;
		}

		try {
			renderResult(calculateQuote(validation.values));
		} catch (error) {
			markStale();
			announce("No pudimos calcular la cotización. Intentá de nuevo más tarde.", "error");
			console.error(error);
		}
	});

	function handleEdit(event) {
		if (!fieldNames.includes(event.target.name)) {
			return;
		}

		markStale();

		if (event.target.getAttribute("aria-invalid") === "true") {
			setFieldError(event.target.name, getValidation().errors[event.target.name]);
		}
	}

	form.addEventListener("input", handleEdit);
	form.addEventListener("change", handleEdit);

	["rent", "expenses"].forEach((name) => {
		const input = form.elements.namedItem(name);

		input.addEventListener("blur", () => {
			const cents = parseMoneyToCents(input.value);

			if (cents === null) {
				return;
			}

			if (getValidation().errors[name]) {
				return;
			}

			input.value = formatMoneyInput(cents);
		});
	});

	form.addEventListener("reset", () => {
		fieldNames.forEach((name) => {
			setFieldError(name);
		});

		result.hidden = true;
		result.dataset.stale = "false";
		summary.replaceChildren();
		document.querySelector("#result-price").textContent = "";
		staleNotice.hidden = true;
		paymentOptions.hidden = true;

		paymentPrices.forEach((element) => {
			element.textContent = "";
		});

		announce("Datos y cotización borrados.");
		form.elements.namedItem("rent").focus();
	});

	form.dataset.initialized = "true";
	document.querySelector("#quote-fields").disabled = false;
}
