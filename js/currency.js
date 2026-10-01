import { PRODUCT_CONFIG } from "./config/product.js";

const currencyFormatter = new Intl.NumberFormat(PRODUCT_CONFIG.locale, {
	style: "currency",
	currency: PRODUCT_CONFIG.currency,
	currencyDisplay: "code",
	minimumFractionDigits: 2,
	maximumFractionDigits: 2,
});

const inputFormatter = new Intl.NumberFormat(PRODUCT_CONFIG.locale, {
	maximumFractionDigits: 0,
});

const minorUnitsPerUnit = BigInt(PRODUCT_CONFIG.minorUnitsPerUnit);

const decimalSeparator = currencyFormatter
	.formatToParts(0)
	.find((part) => part.type === "decimal")
	.value;

export function parseMoneyToCents(raw) {
	if (typeof raw !== "string") {
		return null;
	}

	const value = raw.trim();

	if (!/^(?:\d+|\d{1,3}(?:\.\d{3})+)(?:,\d{1,2})?$/.test(value)) {
		return null;
	}

	const [whole, fraction = ""] = value.replaceAll(".", "").split(",");
	return BigInt(whole) * minorUnitsPerUnit + BigInt(fraction.padEnd(2, "0"));
}

export function formatCurrency(cents) {
	const fraction = (cents % minorUnitsPerUnit).toString().padStart(2, "0");

	return currencyFormatter
		.formatToParts(cents / minorUnitsPerUnit)
		.map((part) => part.type === "fraction" ? fraction : part.value)
		.join("");
}

export function formatMoneyInput(cents) {
	const whole = inputFormatter.format(cents / minorUnitsPerUnit);

	const fraction = (cents % minorUnitsPerUnit)
		.toString()
		.padStart(2, "0")
		.replace(/0+$/, "");

	return fraction ? `${whole}${decimalSeparator}${fraction}` : whole;
}
