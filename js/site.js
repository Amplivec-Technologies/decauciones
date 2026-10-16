import { loadSharedLayout } from "./shared-layout.js";
import { initFeedbackDialog } from "./feedback-dialog.js";
import { initFooterContact } from "./footer-contact.js";
import { initNavigation } from "./navigation.js";

initNavigation();

// Este módulo se carga únicamente en los documentos legales.

void loadSharedLayout().then(() => {
	initFeedbackDialog();
	initFooterContact();

	document.querySelectorAll('[data-include] a[href^="#"]').forEach((link) => {
		link.setAttribute("href", `index.html${link.getAttribute("href")}`);
	});
});
