import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { externalStyles, pages, partials, publicFiles } from "./build-config.mjs";
import { dist, isTextFile, listFiles } from "./files.mjs";
import { assertPublicContent, attribute, parseHtml, walk } from "./public-content.mjs";

export async function validateDist(directory = dist) {
	const files = await listFiles(directory);

	assert.deepEqual(
		files,
		publicFiles,
		"dist/ debe contener exclusivamente la lista de archivos públicos, sin faltantes ni extras.",
	);

	const allowed = new Set(files);
	const origin = "https://pages.invalid/decauciones/";

	function validateReference(value, file) {
		if (!value || /^(?:https?:|mailto:|tel:)/i.test(value)) {
			return;
		}

		assert(!value.startsWith("/"), `${file}: usar rutas relativas al despliegue: ${value}`);

		// Los partials se insertan en la página, por lo tanto sus URLs se resuelven allí.

		const base = partials.includes(file) ? "index.html" : file;
		const url = new URL(value, new URL(base, origin));
		assert(url.href.startsWith(origin), `${file}: referencia fuera del sitio: ${value}`);
		const target = decodeURIComponent(url.pathname.slice(new URL(origin).pathname.length));
		assert(allowed.has(target), `${file}: referencia a archivo no publicado: ${value}`);
	}

	for (const file of files) {
		assert(!/\.map$/i.test(file), `Source map no permitido: ${file}`);
		const buffer = await readFile(path.join(directory, file));
		assert(buffer.length, `Archivo vacío: ${file}`);

		if (!isTextFile(file)) {
			continue;
		}

		const content = buffer.toString("utf8");
		assertPublicContent(content, file);

		if (file.endsWith(".html") || file.endsWith(".svg")) {
			const document = parseHtml(content, partials.includes(file) || file.endsWith(".svg"));

			walk(document, (node) => {
				for (const attr of node.attrs ?? []) {
					if (["href", "src", "data-include", "action", "poster"].includes(attr.name)) {
						validateReference(attr.value, file);
					}

					assert(!/^on[a-z]+$/.test(attr.name), `${file}: JavaScript inline no permitido.`);
					assert(!["srcset", "style"].includes(attr.name), `${file}: recurso inline no cubierto por el build.`);
				}

				if (node.tagName === "script") {
					assert(attribute(node, "src"), `${file}: script inline no permitido.`);
				}

				assert(node.tagName !== "style" && node.tagName !== "base", `${file}: style/base no permitido.`);
			});

			if (file.endsWith(".html")) {
				assert(!/<!--/.test(content), `${file}: comentario HTML sin minificar.`);
			}
		}

		if (file.endsWith(".css")) {
			assert(!/@import\b/i.test(content), `${file}: CSS sin agrupar.`);

			for (const match of content.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g)) {
				validateReference(match[1], file);
			}
		}

		if (file.endsWith(".js")) {
			assert(/_0x[\da-f]+/.test(content), `${file}: falta la ofuscación esperada.`);
			assert(content.length < 200_000, `${file}: excede el presupuesto de 200 KB por bundle.`);
		}
	}

	for (const page of pages) {
		const document = parseHtml(await readFile(path.join(directory, page.source), "utf8"));
		const scripts = [];
		const styles = [];
		const includes = [];

		walk(document, (node) => {
			if (node.tagName === "script") {
				scripts.push(attribute(node, "src"));
			}

			if (node.tagName === "link" && attribute(node, "rel") === "stylesheet") {
				styles.push(attribute(node, "href"));
			}

			const include = attribute(node, "data-include");

			if (include) {
				includes.push(include);
			}
		});

		assert.deepEqual(scripts, [page.bundle], `${page.source}: bundle incorrecto.`);
		assert.deepEqual(styles, [...externalStyles, page.style], `${page.source}: CSS incorrecto.`);
		assert.deepEqual(includes.sort(), [...partials].sort(), `${page.source}: partials incompletos.`);
	}

	return files;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	console.log(`Distribución validada: ${(await validateDist()).length} archivos; sin mapas ni archivos internos.`);
}
