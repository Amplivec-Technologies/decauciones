import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pages, siteOrigin } from "./build-config.mjs";
import { attribute, walk } from "./public-content.mjs";

function textContent(node) {
	return node.value ?? (node.childNodes ?? []).map(textContent).join("");
}

export async function validateSeo(directory, documents) {
	const titles = new Set();
	const descriptions = new Set();
	const canonicalUrls = pages.map((page) => `${siteOrigin}/${page.source === "index.html" ? "" : page.source}`);

	for (const [index, page] of pages.entries()) {
		const nodes = [];
		walk(documents.get(page.source), (node) => nodes.push(node));
		const elements = (tag) => nodes.filter((node) => node.tagName === tag);
		const message = (detail) => `${page.source}: ${detail}`;

		function meta(key) {
			const matches = elements("meta").filter((node) =>
				attribute(node, "name") === key || attribute(node, "property") === key);

			assert.equal(matches.length, 1, message(`debe haber un único metadato ${key}.`));
			const content = attribute(matches[0], "content");
			assert(content?.trim(), message(`${key} vacío.`));
			return content;
		}

		assert.equal(attribute(elements("html")[0], "lang"), "es-AR", message("idioma incorrecto."));
		assert.equal(elements("title").length, 1, message("title ausente o duplicado."));
		const title = textContent(elements("title")[0]).trim();
		const description = meta("description");
		assert(title.includes("deCauciones"), message("title sin la marca."));
		assert(!titles.has(title), message("title repetido."));
		assert(!descriptions.has(description), message("description repetida."));
		titles.add(title);
		descriptions.add(description);
		assert.equal(elements("h1").length, 1, message("debe existir un único h1."));
		assert(textContent(elements("h1")[0]).trim(), message("h1 vacío."));
		let headingLevel = 0;

		for (const heading of nodes.filter((node) => /^h[1-6]$/.test(node.tagName))) {
			const level = Number(heading.tagName[1]);
			assert(level <= headingLevel + 1, message("salto de jerarquía en encabezados."));
			headingLevel = level;
		}

		assert.equal(meta("robots"), "index, follow", message("indexación no habilitada."));

		for (const node of elements("meta")) {
			assert(!/\b(noindex|nofollow|none)\b/i.test(attribute(node, "content") ?? ""), message("bloqueo de indexación."));
			assert.notEqual(attribute(node, "name"), "keywords", message("meta keywords innecesario."));
		}

		const canonical = elements("link").filter((node) => attribute(node, "rel") === "canonical");
		assert.equal(canonical.length, 1, message("canonical ausente o duplicado."));
		assert.equal(attribute(canonical[0], "href"), canonicalUrls[index], message("canonical incorrecto."));
		assert.equal(meta("og:url"), canonicalUrls[index], message("og:url incorrecto."));
		assert.equal(meta("og:title"), title, message("og:title inconsistente."));
		assert.equal(meta("og:description"), description, message("og:description inconsistente."));
		assert.equal(meta("og:type"), "website", message("og:type incorrecto."));
		assert.equal(meta("og:site_name"), "deCauciones", message("marca social incorrecta."));
		assert.equal(meta("og:locale"), "es_AR", message("idioma social incorrecto."));
		assert.equal(meta("twitter:card"), "summary", message("tarjeta social incorrecta."));
		const image = new URL(meta("og:image"));
		assert.equal(image.origin, siteOrigin, message("imagen social fuera del dominio definitivo."));
		assert((await readFile(path.join(directory, image.pathname.slice(1)))).length, message("imagen social vacía."));
		assert(meta("og:image:alt"), message("imagen social sin descripción."));

		for (const imageNode of elements("img")) {
			assert.notEqual(attribute(imageNode, "alt"), undefined, message("imagen sin alt."));
			assert(Number(attribute(imageNode, "width")) > 0, message("imagen sin ancho."));
			assert(Number(attribute(imageNode, "height")) > 0, message("imagen sin alto."));
		}

		assert.equal(elements("footer").length, 1, message("footer ausente o duplicado."));
		assert.equal(elements("main").length, 1, message("contenido principal ausente o duplicado."));
		const footerLinks = [];

		walk(elements("footer")[0], (node) => {
			if (node.tagName === "a") {
				footerLinks.push(new URL(attribute(node, "href"), canonicalUrls[index]).href);
			}
		});

		for (const legalUrl of canonicalUrls.slice(1)) {
			assert(footerLinks.includes(legalUrl), message(`falta enlace legal rastreable: ${legalUrl}`));
		}

		for (const link of elements("a")) {
			const url = new URL(attribute(link, "href"), canonicalUrls[index]);

			if (url.origin === siteOrigin) {
				assert.notEqual(url.pathname, "/index.html", message("enlace a variante no canónica de la landing."));
			}
		}
	}

	const sitemap = await readFile(path.join(directory, "sitemap.xml"), "utf8");
	assert(sitemap.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"'), "Namespace de sitemap inválido.");
	const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
	assert.deepEqual(locations.sort(), [...canonicalUrls].sort(), "El sitemap debe contener solo las tres URLs canónicas.");
	const robots = await readFile(path.join(directory, "robots.txt"), "utf8");
	assert.match(robots, /^User-agent: \*$/m, "robots.txt debe permitir los rastreadores públicos.");
	assert.match(robots, /^Allow: \/$/m, "robots.txt debe permitir el rastreo.");
	assert(!/^Disallow:\s*\S+/m.test(robots), "robots.txt no debe bloquear recursos públicos.");
	assert(robots.includes(`Sitemap: ${siteOrigin}/sitemap.xml`), "robots.txt debe indicar el sitemap definitivo.");
}
