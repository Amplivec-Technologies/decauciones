import { CONTRACT_TERMS, PRODUCT_CONFIG } from "./config/product.js";
import { PROVINCES } from "./config/provinces.js";
import { parseMoneyToCents } from "./currency.js";

const provinceCodes = new Set(PROVINCES.map((province) => province.code));

export function validateQuoteValues(values, config = PRODUCT_CONFIG) {
	const errors = {};
	const rentError = "Ingresá un alquiler mayor que 0. Usá coma para los centavos.";
	const expensesError = "Ingresá un importe de expensas válido. Usá coma para los centavos.";

	if (typeof values.rentCents !== "bigint") {
		errors.rent = rentError;
	} else if (values.rentCents <= 0n) {
		errors.rent = rentError;
	}

	if (typeof values.expensesCents !== "bigint") {
		errors.expenses = expensesError;
	} else if (values.expensesCents < 0n) {
		errors.expenses = expensesError;
	}

	const terms = Object.keys(config.premiumFactorNumeratorsByTerm).map(Number);

	if (!terms.includes(values.durationMonths)) {
		errors.duration = "Seleccioná la duración del contrato.";
	}

	if (!provinceCodes.has(values.province)) {
		errors.province = "Seleccioná una provincia o CABA.";
	}

	if (!config.roomCategories.some((category) => category.value === values.rooms)) {
		errors.rooms = "Seleccioná la cantidad de ambientes.";
	}

	return errors;
}

export function validateQuote(raw) {
	let duration = null;

	if (typeof raw.duration === "string") {
		if (/^\d+$/.test(raw.duration)) {
			duration = Number(raw.duration);
		}
	}

	const values = {
		rentCents: parseMoneyToCents(raw.rent),
		expensesCents: typeof raw.expenses === "string" && !raw.expenses.trim()
			? 0n
			: parseMoneyToCents(raw.expenses),
		durationMonths: CONTRACT_TERMS.includes(duration) ? duration : null,
		province: raw.province,
		rooms: raw.rooms,
	};

	const errors = validateQuoteValues(values);

	return {
		valid: Object.keys(errors).length === 0,
		values,
		errors,
	};
}
