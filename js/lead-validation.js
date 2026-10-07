import { LEAD_CONFIG } from "./config/leads.js";

export function validateLead(raw, audience, requireConsent = false) {
	const limits = LEAD_CONFIG.validation;
	const errors = {};
	const fullName = typeof raw.fullName === "string" ? raw.fullName.trim().replace(/\s+/g, " ") : "";
	const phone = typeof raw.phone === "string" ? raw.phone.trim() : "";
	const email = typeof raw.email === "string" ? raw.email.trim() : "";
	const phoneDigits = phone.replace(/\D/g, "");
	const nameParts = fullName.split(" ").filter((part) => /\p{L}/u.test(part));

	if (!/^[\p{L}\p{M} .'-]+$/u.test(fullName) || nameParts.length < 2) {
		errors.fullName = "Ingresá tu nombre y apellido.";
	} else if (fullName.length > limits.nameMaxLength) {
		errors.fullName = `Usá hasta ${limits.nameMaxLength} caracteres para el nombre y apellido.`;
	}

	if (!/^\+?[\d ()-]+$/.test(phone)) {
		errors.phone = "Ingresá un celular válido con código de área.";
	} else if (phoneDigits.length < limits.phoneMinDigits || phoneDigits.length > limits.phoneMaxDigits) {
		errors.phone = "Revisá el celular e incluí el código de área.";
	} else if (/^0+$/.test(phoneDigits)) {
		errors.phone = "Ingresá un celular válido.";
	}

	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > limits.emailMaxLength) {
		errors.email = "Ingresá un email válido, por ejemplo nombre@dominio.com.";
	}

	const values = {
		fullName,
		phone: phone.replace(/[ ()-]/g, ""),
		email,
		consent: raw.consent === "on",
	};

	if (audience === "tenant") {
		const nationalId = typeof raw.dni === "string" ? raw.dni.trim() : "";
		const nationalIdDigits = nationalId.replaceAll(".", "");
		const hasValidFormat = /^\d+$/.test(nationalId) || /^\d{1,3}(?:\.\d{3}){1,2}$/.test(nationalId);

		if (!hasValidFormat || nationalIdDigits.length < limits.nationalIdMinDigits || nationalIdDigits.length > limits.nationalIdMaxDigits) {
			errors.dni = "Ingresá un DNI válido, con o sin puntos.";
		} else if (/^0+$/.test(nationalIdDigits)) {
			errors.dni = "Ingresá un DNI válido.";
		}

		values.dni = nationalIdDigits;
	} else if (audience !== "agency") {
		throw new RangeError("El tipo de consulta no es válido.");
	}

	if (requireConsent && !values.consent) {
		errors.consent = "Confirmá que leíste los términos de uso y las políticas de privacidad para enviar la consulta.";
	}

	return { valid: Object.keys(errors).length === 0, values, errors };
}
