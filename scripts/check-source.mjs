import { execFileSync } from "node:child_process";
import path from "node:path";
import { assets, pages, partials } from "./build-config.mjs";
import { isTextFile, listFiles, readSource, readSourceBuffer, root } from "./files.mjs";
import { assertPublicContent } from "./public-content.mjs";

const scripts = (await listFiles(path.join(root, "js"))).filter((file) => file.endsWith(".js"));
const styles = [...new Set(pages.flatMap((page) => page.styles))];
const files = [
	...scripts.map((file) => `js/${file}`),
	...styles,
	...pages.map((page) => page.source),
	...partials,
	...assets,
];

for (const file of files) {
	if (isTextFile(file)) {
		assertPublicContent(await readSource(file), file);
	} else if (!(await readSourceBuffer(file)).length) {
		throw new Error(`Archivo binario vacío: ${file}`);
	}

	if (file.endsWith(".js")) {
		execFileSync(process.execPath, ["--check", path.join(root, file)], { stdio: "inherit" });
	}
}

console.log(`Fuentes verificadas: ${files.length} archivos públicos de entrada.`);
