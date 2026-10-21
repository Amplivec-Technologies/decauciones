import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { assets, pages, partials } from "./build-config.mjs";
import { dist, listFiles, readSourceBuffer, root } from "./files.mjs";
import { validateDist } from "./validate-dist.mjs";

const production = process.argv.includes("--dist");

function getOption(name, fallback) {
	return process.argv.find((argument) => argument.startsWith(`--${name}=`))?.split("=")[1] ?? fallback;
}

const port = Number(getOption("port", production ? "4173" : "8000"));
const base = getOption("base", "/");

if (!/^\/(?:[a-zA-Z0-9_-]+\/)*$/.test(base)) {
	throw new Error("Base inválida: usar / o /decauciones/.");
}

let files;

if (production) {
	files = await validateDist();
} else {
	files = [
		...pages.map((page) => page.source),
		...partials,
		...assets,
		...(await listFiles(path.join(root, "js"))).filter((file) => file.endsWith(".js")).map((file) => `js/${file}`),
		...new Set(pages.flatMap((page) => page.styles)),
	];
}

const allowed = new Set(files);

const mimeTypes = {
	".html": "text/html",
	".js": "text/javascript",
	".css": "text/css",
	".ico": "image/x-icon",
	".jpg": "image/jpeg",
	".svg": "image/svg+xml",
	".otf": "font/otf",
	".png": "image/png",
	".txt": "text/plain",
	".xml": "application/xml",
};

const server = createServer(async (request, response) => {
	try {
		const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
		const file = pathname.slice(base.length) || "index.html";

		if (!["GET", "HEAD"].includes(request.method) || !pathname.startsWith(base) || !allowed.has(file)) {
			response.writeHead(404).end();
			return;
		}

		const body = production ? await readFile(path.join(dist, file)) : await readSourceBuffer(file);

		response.writeHead(200, {
			"Content-Type": mimeTypes[path.extname(file)] ?? "application/octet-stream",
			"Cache-Control": "no-store",
			"X-Content-Type-Options": "nosniff",
		});

		response.end(request.method === "HEAD" ? undefined : body);
	} catch {
		response.writeHead(500).end();
	}
});

server.listen(port, "127.0.0.1", () => {
	console.log(`${production ? "dist/" : "Fuentes"}: http://127.0.0.1:${port}${base}`);
});
