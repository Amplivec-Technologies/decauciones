import { LEAD_CONFIG } from "./config/leads.js";
import { showFeedbackDialog } from "./feedback-dialog.js";
import { validateLead } from "./lead-validation.js";
import { isLeadSubmissionAvailable, submitLead } from "./lead-service.js";

export function initLeads() {
	let currentQuote = null;
	const interestButton = document.querySelector("#interest-button");
	const agencyButton = document.querySelector("#agency-interest-button");
	const states = new Map();

	function announce(state, message, tone = "info") {
		state.status.textContent = message;
		state.status.dataset.tone = tone;
	}

	function showError(state, name, message) {
		const input = state.form.elements.namedItem(name);
		const error = state.form.querySelector(`[data-error-for="${name}"]`);

		if (!input || !error) {
			return;
		}

		if (message) {
			input.setAttribute("aria-invalid", "true");
		} else {
			input.removeAttribute("aria-invalid");
		}

		error.textContent = message || "";
		error.hidden = !message;
	}

	function closePanel(state, returnFocus = true) {
		state.panel.hidden = true;
		state.trigger.setAttribute("aria-expanded", "false");

		if (returnFocus) {
			state.trigger.focus();
		}
	}

	function openPanel(state) {
		if (state.audience === "tenant" && !currentQuote) {
			return;
		}

		state.panel.hidden = false;
		state.trigger.setAttribute("aria-expanded", "true");
		state.title.focus({ preventScroll: true });
		state.panel.scrollIntoView({ block: "start" });
	}

	document.querySelectorAll("[data-lead-form]").forEach((form) => {
		const endpoint = form.getAttribute("action")?.trim() ? form.action : "";
		const available = isLeadSubmissionAvailable(endpoint);
		const audience = form.dataset.leadForm;

		const state = {
			audience,
			form,
			panel: document.querySelector(`#${audience}-lead-panel`),
			title: document.querySelector(`#${audience}-lead-title`),
			trigger: audience === "tenant" ? interestButton : agencyButton,
			fields: form.querySelector("fieldset"),
			send: form.querySelector("[data-lead-send]"),
			status: form.querySelector("[data-lead-status]"),
			controller: null,
			received: false,
		};

		states.set(audience, state);

		const fieldNames = ["fullName", "dni", "phone", "email", "consent"];

		form.elements.namedItem("fullName").maxLength = LEAD_CONFIG.validation.nameMaxLength;
		form.elements.namedItem("email").maxLength = LEAD_CONFIG.validation.emailMaxLength;

		function updateSendState() {
			const missingQuote = audience === "tenant" && !currentQuote;
			state.send.disabled = !available || missingQuote || !!state.controller || state.received;
		}

		function getValidation() {
			return validateLead(Object.fromEntries(new FormData(form)), audience, available);
		}

		state.updateSendState = updateSendState;
		state.fields.disabled = false;
		updateSendState();
		state.trigger.addEventListener("click", () => openPanel(state));

		document.querySelector(`[data-lead-close="${audience}"]`).addEventListener("click", () => {
			closePanel(state);
		});

		form.addEventListener("focusout", (event) => {
			if (!fieldNames.includes(event.target.name)) {
				return;
			}

			const validation = getValidation();
			showError(state, event.target.name, validation.errors[event.target.name]);
		});

		form.addEventListener("input", (event) => {
			if (!fieldNames.includes(event.target.name)) {
				return;
			}

			state.received = false;
			updateSendState();

			if (event.target.getAttribute("aria-invalid") === "true") {
				const validation = getValidation();
				showError(state, event.target.name, validation.errors[event.target.name]);
			}
		});

		form.addEventListener("reset", () => {
			state.controller?.abort();
			state.controller = null;
			state.received = false;
			state.fields.disabled = false;
			state.panel.removeAttribute("aria-busy");
			fieldNames.forEach((name) => showError(state, name));
			announce(state, "");
			updateSendState();
		});

		form.addEventListener("submit", async (event) => {
			event.preventDefault();

			if (state.controller || state.received) {
				return;
			}

			const raw = Object.fromEntries(new FormData(form));
			const validation = validateLead(raw, audience, available);
			fieldNames.forEach((name) => showError(state, name, validation.errors[name]));

			if (!validation.valid) {
				announce(state, "Revisá los campos señalados.", "error");
				form.querySelector('[aria-invalid="true"]')?.focus();
				return;
			}

			if (!available) {
				const message = "El envío no está habilitado. No enviamos ni guardamos tus datos.";
				announce(state, "");

				if (!showFeedbackDialog({ title: "No pudimos enviar la consulta", message, type: "error" })) {
					announce(state, message, "error");
				}

				return;
			}

			if (audience === "tenant" && !currentQuote) {
				announce(state, "Volvé a calcular tu caución antes de continuar.", "error");
				return;
			}

			const controller = new AbortController();
			state.controller = controller;
			state.fields.disabled = true;
			state.panel.setAttribute("aria-busy", "true");
			announce(state, "Enviando consulta…");
			updateSendState();

			try {
				const receipt = await submitLead(endpoint, raw, audience, currentQuote, controller.signal);

				if (state.controller !== controller) {
					return;
				}

				if (receipt.status === "received") {
					form.reset();
					state.received = true;
					announce(state, "");

					const dialogShown = showFeedbackDialog({
						title: "Consulta enviada",
						message: "Recibimos tus datos. Un asesor comercial se va a poner en contacto.",
						type: "success",
					});

					if (!dialogShown) {
						announce(state, "Recibimos tus datos. Un asesor comercial se va a poner en contacto.", "success");
					}
				} else {
					const message = "El envío no está habilitado. No enviamos ni guardamos tus datos.";
					announce(state, "");

					if (!showFeedbackDialog({ title: "No pudimos enviar la consulta", message, type: "error" })) {
						announce(state, message, "error");
					}
				}
			} catch {
				if (state.controller === controller) {
					const message = "No pudimos confirmar el envío. Revisá tu conexión e intentá nuevamente.";
					announce(state, "");

					if (!showFeedbackDialog({ title: "No pudimos enviar la consulta", message, type: "error" })) {
						announce(state, message, "error");
					}
				}
			} finally {
				if (state.controller === controller) {
					state.controller = null;
					state.fields.disabled = false;
					state.panel.removeAttribute("aria-busy");
				}

				updateSendState();
			}
		});
	});

	agencyButton.disabled = false;
	interestButton.disabled = true;

	return {
		setQuote(quote) {
			currentQuote = quote;
			interestButton.disabled = false;
			states.get("tenant").updateSendState();
		},
		invalidateQuote() {
			currentQuote = null;
			interestButton.disabled = true;
			const state = states.get("tenant");
			state.form.reset();
			closePanel(state, false);
		},
	};
}
