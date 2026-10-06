import { loadSharedLayout } from "./shared-layout.js";
import { initNavigation } from "./navigation.js";

initNavigation();

// Este módulo se carga únicamente en los documentos legales.

void loadSharedLayout().then(() => {
	document.querySelectorAll('[data-include] a[href^="#"]').forEach((link) => {
		link.setAttribute("href", `index.html${link.getAttribute("href")}`);
	});

	document.querySelector(".site-footer .text-link")?.setAttribute("href", "#contenido");
});
