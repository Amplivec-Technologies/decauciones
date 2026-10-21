import { lstat, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const dist = path.join(root, "dist");
const textExtensions = new Set([".css", ".html", ".js", ".json", ".md", ".svg", ".txt", ".xml"]);

export function isTextFile(file) {
	return textExtensions.has(path.extname(file).toLowerCase());
}

export async function listFiles(directory) {
	const result = [];
	const info = await lstat(directory);

	if (!info.isDirectory() || info.isSymbolicLink()) {
		throw new Error(`Directorio inválido: ${directory}`);
	}

	for (const entry of await readdir(directory, { withFileTypes: true })) {
		const absolute = path.join(directory, entry.name);
		const stat = await lstat(absolute);

		if (stat.isSymbolicLink() || (!stat.isFile() && !stat.isDirectory()) || (stat.nlink > 1 && stat.isFile())) {
			throw new Error(`Enlace o archivo especial no permitido: ${entry.name}`);
		}

		if (stat.isDirectory()) {
			const children = await listFiles(absolute);

			if (!children.length) {
				throw new Error(`Directorio vacío no permitido: ${entry.name}`);
			}

			result.push(...children.map((child) => `${entry.name}/${child}`));
		} else {
			result.push(entry.name);
		}
	}

	return result.sort();
}

export async function readSourceBuffer(file) {
	const absolute = path.resolve(root, file);

	if (!absolute.startsWith(root)) {
		throw new Error(`Fuente fuera del proyecto: ${file}`);
	}

	// Rechazar también enlaces simbólicos en directorios padres.

	let current = root;

	for (const segment of path.relative(root, absolute).split(path.sep)) {
		current = path.join(current, segment);

		if ((await lstat(current)).isSymbolicLink()) {
			throw new Error(`Symlink en fuente: ${file}`);
		}
	}

	return readFile(absolute);
}

export async function readSource(file) {
	return (await readSourceBuffer(file)).toString("utf8");
}
