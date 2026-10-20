export const LEAD_CONFIG = Object.freeze({
	requestTimeoutMs: 12000,
	validation: Object.freeze({
		nameMaxLength: 120,
		nationalIdMinDigits: 6,
		nationalIdMaxDigits: 11,
		phoneMinDigits: 10,
		phoneMaxDigits: 15,
		emailMaxLength: 254,
	}),
});
