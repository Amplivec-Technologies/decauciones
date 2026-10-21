// Lista positiva: agregar archivos públicos requiere una decisión explícita.
// Los recursos relativos permiten previsualizar; las URLs SEO usan el dominio definitivo.

export const siteOrigin = "https://decauciones.com.ar";

export const pages = [
	{
		source: "index.html",
		script: "js/main.js",
		bundle: "js/app.min.js",
		style: "css/app.min.css",
		styles: ["css/variables.css", "css/style.css", "css/quote.css", "css/leads.css"],
	},
	{
		source: "politica-de-privacidad.html",
		script: "js/site.js",
		bundle: "js/site.min.js",
		style: "css/legal.min.css",
		styles: ["css/variables.css", "css/style.css", "css/legal.css"],
	},
	{
		source: "terminos-de-uso.html",
		script: "js/site.js",
		bundle: "js/site.min.js",
		style: "css/legal.min.css",
		styles: ["css/variables.css", "css/style.css", "css/legal.css"],
	},
];

export const partials = [
	"partials/navbar.html",
	"partials/footer.html",
	"partials/feedback-dialog.html",
	"partials/whatsapp.html",
];
export const externalStyles = [
	"https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css",
	"https://fonts.googleapis.com/css2?family=Libre+Baskerville:ital,wght@0,400;0,700;1,400&display=swap",
];
export const assets = [
	"robots.txt",
	"sitemap.xml",
	"fonts/creato-display-black.otf",
	"fonts/creato-display-bold.otf",
	"fonts/creato-display-medium.otf",
	"fonts/creato-display-regular.otf",
	"fonts/creato-license.txt",
	"img/brand/logo-color.svg",
	"img/brand/logo-white.svg",
	"img/content/hero-caucion.jpg",
	"img/content/home-coverage.jpg",
	"img/content/real-estate-agencies.jpg",
	"img/favicon/apple-touch-icon.png",
	"img/favicon/favicon.ico",
	"img/favicon/favicon.svg",
	"img/icons.svg",
];

export const publicFiles = [...new Set([
	...pages.flatMap((page) => [page.source, page.bundle, page.style]),
	...assets,
])].sort();

export const htmlOptions = {
	collapseWhitespace: true,
	conservativeCollapse: true, // Mantener espacios entre elementos inline.
	removeComments: true,
	removeAttributeQuotes: false,
	removeOptionalTags: false,
	removeEmptyAttributes: false,
	removeRedundantAttributes: false,
	minifyCSS: false,
	minifyJS: false,
};

export const browserTargets = ["chrome90", "firefox90", "safari15"];
