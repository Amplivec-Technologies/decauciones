import { loadSharedLayout } from "./shared-layout.js";
import { initFeedbackDialog } from "./feedback-dialog.js";
import { initFooterContact } from "./footer-contact.js";
import { initNavigation } from "./navigation.js";

// Este módulo se carga únicamente en los documentos legales.

void loadSharedLayout().then(() => {
	initNavigation();
	initFeedbackDialog();
	initFooterContact();
});
