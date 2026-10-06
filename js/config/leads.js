export const LEAD_CONFIG = Object.freeze({
	endpoint: null,
	privacyUrl: null,
	consentText: null,
	requestTimeoutMs: 12000,
	validation: Object.freeze({
		nameMaxLength: 120,
		nationalIdMinDigits: 6,
		nationalIdMaxDigits: 9,
		phoneMinDigits: 10,
		phoneMaxDigits: 15,
		emailMaxLength: 254,
	}),
});
