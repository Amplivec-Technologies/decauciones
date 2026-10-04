export function initNavigation() {
	document.addEventListener("click", (event) => {
		const menu = document.querySelector(".mobile-menu[open]");

		if (!menu) {
			return;
		}

		if (!menu.contains(event.target) || event.target.closest("a[href]")) {
			menu.open = false;
		}
	});

	document.addEventListener("keydown", (event) => {
		if (event.key !== "Escape") {
			return;
		}

		const menu = document.querySelector(".mobile-menu[open]");

		if (menu) {
			menu.open = false;
			menu.querySelector("summary").focus();
		}
	});
}
