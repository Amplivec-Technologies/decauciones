export const PRODUCT_CONFIG = Object.freeze({
	currency: "ARS",
	locale: "es-AR",
	minorUnitsPerUnit: 100,
	defaultDurationMonths: 24,
	premiumFactorDenominator: 100,
	premiumFactorNumeratorsByTerm: Object.freeze({
		12: 66,
		24: 130,
		36: 198,
	}),
	paymentDiscountPercent: 15,
	roomCategories: Object.freeze([
		{ value: "1", label: "1 ambiente" },
		{ value: "2", label: "2 ambientes" },
		{ value: "3", label: "3 ambientes" },
		{ value: "4", label: "4 ambientes" },
		{ value: "5+", label: "5 o más ambientes" },
	].map(Object.freeze)),
});

export const CONTRACT_TERMS = Object.freeze(
	Object.keys(PRODUCT_CONFIG.premiumFactorNumeratorsByTerm).map(Number)
);
