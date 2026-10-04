export const LEAD_CONFIG = Object.freeze({
	endpoint: null,
	privacyUrl: null,
	consentText: null,
	requestTimeoutMs: 12000,
	validation: Object.freeze({
		nameMaxLength: 120,
		dniMinDigits: 6,
		dniMaxDigits: 9,
		phoneMinDigits: 10,
		phoneMaxDigits: 15,
		emailMaxLength: 254,
	}),
});
