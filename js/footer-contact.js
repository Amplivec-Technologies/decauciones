import { showFeedbackDialog } from "./feedback-dialog.js";

function copyWithFallback(value) {
	const input = document.createElement("textarea");
	input.value = value;
	input.setAttribute("readonly", "");
	input.style.position = "fixed";
	input.style.opacity = "0";
	document.body.append(input);
	input.select();
	const copied = document.execCommand("copy");
	input.remove();

	if (!copied) {
		throw new Error("No se pudo copiar el email.");
	}
}

async function copyText(value) {
	if (navigator.clipboard && window.isSecureContext) {
		try {
			await navigator.clipboard.writeText(value);
			return;
		} catch {
			copyWithFallback(value);
			return;
		}
	}

	copyWithFallback(value);
}

export function initFooterContact() {
	const emailLink = document.querySelector("[data-copy-email]");

	if (!emailLink) {
		return;
	}

	emailLink.addEventListener("click", async (event) => {
		event.preventDefault();
		const selection = window.getSelection();

		if (selection && !selection.isCollapsed && selection.containsNode(emailLink, true)) {
			return;
		}

		try {
			await copyText(emailLink.dataset.copyEmail);

			showFeedbackDialog({
				title: "Email copiado",
				message: "La dirección info@decauciones.com se copió al portapapeles.",
			});
		} catch (error) {
			console.error(error);
			window.location.href = emailLink.href;
		}
	});
}
