import { LEAD_CONFIG } from "./config/leads.js";

function hasValidCuitCheckDigit(value) {
	const weights = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];
	const sum = weights.reduce((total, weight, index) => total + Number(value[index]) * weight, 0);
	const remainder = 11 - sum % 11;
	const expectedDigit = remainder === 11 ? 0 : remainder === 10 ? 9 : remainder;

	return Number(value[10]) === expectedDigit;
}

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

	if (!["tenant", "agency"].includes(audience)) {
		throw new RangeError("El tipo de consulta no es válido.");
	}

	const nationalId = typeof raw.dni === "string" ? raw.dni.trim() : "";
	const nationalIdDigits = nationalId.replace(/[.\-]/g, "");

	const hasValidFormat = /^\d{6,11}$/.test(nationalId) || /^\d{1,2}\.\d{3}\.\d{3}$/.test(nationalId) ||
		/^\d{2}-\d{8}-\d$/.test(nationalId);

	if (nationalId) {
		if (!hasValidFormat || nationalIdDigits.length < limits.nationalIdMinDigits || nationalIdDigits.length > limits.nationalIdMaxDigits) {
			errors.dni = "Ingresá un DNI o CUIT válido, con o sin puntos o guiones.";
		} else if (/^0+$/.test(nationalIdDigits)) {
			errors.dni = "Ingresá un DNI o CUIT válido.";
		} else if (nationalIdDigits.length === 11 && !hasValidCuitCheckDigit(nationalIdDigits)) {
			errors.dni = "Revisá el dígito verificador del CUIT.";
		}
	}

	values.dni = nationalIdDigits;

	if (requireConsent && !values.consent) {
		errors.consent = "Confirmá que leíste los términos de uso y las políticas de privacidad para enviar la consulta.";
	}

	return { valid: Object.keys(errors).length === 0, values, errors };
}
