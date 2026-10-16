const icons = {
	success: "bi-check-lg",
	error: "bi-exclamation-lg",
	info: "bi-info-lg",
};

export function initFeedbackDialog() {
	const dialog = document.querySelector("#feedback-dialog");

	if (typeof HTMLDialogElement === "undefined" || !(dialog instanceof HTMLDialogElement)) {
		return null;
	}

	if (dialog.dataset.initialized === "true") {
		return dialog;
	}

	dialog.addEventListener("click", (event) => {
		if (event.target === dialog) {
			dialog.close();
		}
	});

	dialog.dataset.initialized = "true";
	return dialog;
}

export function showFeedbackDialog({ title, message, type = "success", buttonLabel = "Aceptar" }) {
	const dialog = initFeedbackDialog();

	if (!dialog) {
		return false;
	}

	const normalizedType = Object.prototype.hasOwnProperty.call(icons, type) ? type : "info";
	dialog.dataset.tone = normalizedType;
	dialog.querySelector("[data-feedback-dialog-icon]").className = `bi ${icons[normalizedType]}`;
	dialog.querySelector("[data-feedback-dialog-title]").textContent = title;
	dialog.querySelector("[data-feedback-dialog-message]").textContent = message;
	dialog.querySelector("[data-feedback-dialog-close]").textContent = buttonLabel;

	if (dialog.open) {
		dialog.close();
	}

	dialog.showModal();
	return true;
}
