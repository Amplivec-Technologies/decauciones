import { loadSharedLayout } from "./shared-layout.js";
import { initFeedbackDialog } from "./feedback-dialog.js";
import { initFooterContact } from "./footer-contact.js";
import { initQuote } from "./quote-ui.js";
import { initLeads } from "./lead-ui.js";
import { initNavigation } from "./navigation.js";

const leads = initLeads();

initQuote({
	onCalculated: leads.setQuote,
	onInvalidated: leads.invalidateQuote,
});

void loadSharedLayout().then(() => {
	initNavigation();
	initFeedbackDialog();
	initFooterContact();
});
