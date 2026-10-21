import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { build } from "esbuild";
import { minify } from "html-minifier-terser";
import JavaScriptObfuscator from "javascript-obfuscator";
import { serialize } from "parse5";
import { assets, browserTargets, externalStyles, htmlOptions, pages, partials } from "./build-config.mjs";
import obfuscationOptions from "./obfuscation.config.mjs";
import { dist, isTextFile, readSource, readSourceBuffer, root } from "./files.mjs";
import { assertPublicContent, attribute, parseHtml, walk } from "./public-content.mjs";
import { validateDist } from "./validate-dist.mjs";

export async function buildSite() {
	await rm(dist, { recursive: true, force: true });
	await mkdir(dist, { recursive: true });

	try {
		const generated = new Set();

		async function emit(file, content) {
			assertPublicContent(content, file);
			await mkdir(path.dirname(path.join(dist, file)), { recursive: true });
			await writeFile(path.join(dist, file), content);
			generated.add(file);
		}

		async function readPublicSource(file) {
			const content = await readSource(file);
			assertPublicContent(content, file);
			return content;
		}

		async function bundle(options) {
			const result = await build({
				absWorkingDir: root,
				bundle: true,
				write: false,
				minify: true,
				sourcemap: false,
				legalComments: "none",
				target: browserTargets,
				metafile: true,
				logLevel: "silent",
				...options,
			});

			if (result.warnings.length) {
				throw new Error(result.warnings.map((warning) => warning.text).join("\n"));
			}

			for (const input of Object.keys(result.metafile.inputs)) {
				if (input === "<stdin>") {
					continue;
				}

				if (!/^(?:js\/.*\.js|css\/.*\.css)$/.test(input)) {
					throw new Error(`Dependencia de navegador no autorizada: ${input}`);
				}

				await readPublicSource(input);
			}

			if (result.outputFiles.length !== 1) {
				throw new Error("Bundle inesperado: revisar lista de archivos públicos.");
			}

			return result.outputFiles[0].text;
		}

		for (const page of pages) {
			if (!generated.has(page.bundle)) {
				const code = await bundle({ entryPoints: [page.script], format: "esm", platform: "browser" });
				const obfuscated = JavaScriptObfuscator.obfuscate(code, obfuscationOptions).getObfuscatedCode();
				await emit(page.bundle, obfuscated);
			}

			if (!generated.has(page.style)) {
				const css = await bundle({
					external: ["../fonts/*", "../img/*"],
					stdin: {
						contents: page.styles.map((file) => `@import "./${file}";`).join("\n"),
						loader: "css",
						resolveDir: root,
					},
				});

				await emit(page.style, css);
			}

			const document = parseHtml(await readPublicSource(page.source));
			const includes = [];

			walk(document, (node) => {
				if (attribute(node, "data-include")) {
					includes.push(node);
				}
			});

			const includedFiles = includes.map((node) => attribute(node, "data-include")).sort();

			if (JSON.stringify(includedFiles) !== JSON.stringify([...partials].sort())) {
				throw new Error(`${page.source}: partials incompletos o duplicados.`);
			}

			// Publicar el layout completo para lectores y rastreadores sin JavaScript.

			for (const target of includes) {
				const source = attribute(target, "data-include");

				if (!partials.includes(source)) {
					throw new Error(`${page.source}: partial no autorizado: ${source}`);
				}

				const fragment = parseHtml(await readPublicSource(source), true);
				target.childNodes = fragment.childNodes;
				target.childNodes.forEach((child) => child.parentNode = target);
				target.attrs = target.attrs.filter((attr) => attr.name !== "data-include");
			}

			const styles = [];
			const scripts = [];

			walk(document, (node) => {
				if (node.tagName === "link" && attribute(node, "rel") === "stylesheet") {
					styles.push(node);
				}

				if (node.tagName === "script" && attribute(node, "type") !== "application/ld+json") {
					scripts.push(node);
				}
			});

			const actualStyles = styles.map((node) => attribute(node, "href"));

			if (JSON.stringify(actualStyles) !== JSON.stringify([...externalStyles, ...page.styles]) ||
				styles.some((node) => node.attrs.some((attr) => !["rel", "href"].includes(attr.name)))) {
				throw new Error(`${page.source}: actualizar configuración del bundle CSS (orden/atributos).`);
			}

			if (scripts.length !== 1 || attribute(scripts[0], "src") !== page.script ||
				attribute(scripts[0], "type") !== "module") {
				throw new Error(`${page.source}: entrada JavaScript inesperada.`);
			}

			scripts[0].attrs.find((attr) => attr.name === "src").value = page.bundle;

			// Las hojas externas se conservan como enlaces; solo se agrupa el CSS local.

			const localStyles = styles.filter((node) => !externalStyles.includes(attribute(node, "href")));
			localStyles[0].attrs.find((attr) => attr.name === "href").value = page.style;

			for (const style of localStyles.slice(1)) {
				style.parentNode.childNodes = style.parentNode.childNodes.filter((node) => node !== style);
			}

			await emit(page.source, await minify(serialize(document), htmlOptions));
		}

		for (const file of assets) {
			if (isTextFile(file)) {
				await emit(file, await readPublicSource(file));
			} else {
				await emit(file, await readSourceBuffer(file));
			}
		}

		await validateDist();
		console.log(`Build completo: ${generated.size} archivos en dist/.`);
	} catch (error) {
		// Un build fallido nunca deja un dist/ parcial utilizable por error.

		await rm(dist, { recursive: true, force: true });
		throw error;
	}
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
	await buildSite();
}
