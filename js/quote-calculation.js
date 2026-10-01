import { PRODUCT_CONFIG } from "./config/product.js";
import { validateQuoteValues } from "./quote-validation.js";

function multiplyAndRound(cents, numerator, denominator) {
	const divisor = BigInt(denominator);
	return (cents * BigInt(numerator) + divisor / 2n) / divisor;
}

export function calculateQuote(values, config = PRODUCT_CONFIG) {
	if (!values) {
		throw new RangeError("Los datos de la cotización no son válidos.");
	}

	const errors = validateQuoteValues(values, config);

	if (Object.keys(errors).length > 0) {
		throw new RangeError("Los datos de la cotización no son válidos.");
	}

	const numerator = config.premiumFactorNumeratorsByTerm[values.durationMonths];
	const denominator = config.premiumFactorDenominator;
	const discountPercent = config.paymentDiscountPercent;
	const configurationError = "La configuración del cálculo no es válida.";

	if (!Number.isSafeInteger(numerator)) {
		throw new RangeError(configurationError);
	}

	if (numerator <= 0) {
		throw new RangeError(configurationError);
	}

	if (!Number.isSafeInteger(denominator)) {
		throw new RangeError(configurationError);
	}

	if (denominator <= 0) {
		throw new RangeError(configurationError);
	}

	if (!Number.isInteger(discountPercent)) {
		throw new RangeError(configurationError);
	}

	if (discountPercent < 0 || discountPercent > 100) {
		throw new RangeError(configurationError);
	}

	const premiumCents = multiplyAndRound(values.rentCents, numerator, denominator);
	const discountedPremiumCents = multiplyAndRound(premiumCents, 100 - discountPercent, 100);

	const quote = {
		premiumCents: premiumCents,
		discountedPremiumCents: discountedPremiumCents,
		paymentSavingsCents: premiumCents - discountedPremiumCents,
		paymentDiscountPercent: discountPercent,
		durationMonths: values.durationMonths,
		inputs: { ...values },
	};

	return quote;
}
