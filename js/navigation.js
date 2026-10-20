export function initNavigation() {
	const navigationLinks = [...document.querySelectorAll('.desktop-nav a[href^="#"], .mobile-menu nav a[href^="#"]')];
	const sectionLinks = new Map();

	navigationLinks.forEach((link) => {
		const section = document.querySelector(link.getAttribute("href"));

		if (!section) {
			return;
		}

		const links = sectionLinks.get(section) || [];
		links.push(link);
		sectionLinks.set(section, links);
	});

	if ("IntersectionObserver" in window && sectionLinks.size > 0) {
		const visibleSections = new Map();

		function updateCurrentLink() {
			const currentSection = [...visibleSections.entries()]
				.filter(([, entry]) => entry.isIntersecting)
				.sort(([, first], [, second]) => second.intersectionRatio - first.intersectionRatio)[0]?.[0];

			navigationLinks.forEach((link) => link.removeAttribute("aria-current"));
			sectionLinks.get(currentSection)?.forEach((link) => link.setAttribute("aria-current", "location"));
		}

		const observer = new IntersectionObserver((entries) => {
			entries.forEach((entry) => visibleSections.set(entry.target, entry));
			updateCurrentLink();
		}, {
			rootMargin: "-20% 0px -55%",
			threshold: [0, 0.25, 0.5, 0.75],
		});

		sectionLinks.forEach((links, section) => observer.observe(section));
	}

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
