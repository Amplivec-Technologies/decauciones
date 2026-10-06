import { parse, parseFragment } from "parse5";

export function walk(node, visit) {
	visit(node);

	for (const child of node.childNodes ?? []) {
		walk(child, visit);
	}

	if (node.content) {
		walk(node.content, visit);
	}
}

export function attribute(node, name) {
	return node.attrs?.find((attr) => attr.name === name)?.value;
}

export function parseHtml(markup, fragment = false) {
	return fragment ? parseFragment(markup) : parse(markup);
}

// Detección defensiva de formatos conocidos, no una garantía de confidencialidad.
// Se ejecuta ANTES de ofuscar y sobre el artefacto; nunca imprime el valor hallado.

export function assertPublicContent(content, file) {
	const forbidden = [
		["source map o referencia de depuración", /sourceMappingURL|sourceURL\s*=/i],
		["clave privada", /-----BEGIN (?:[A-Z0-9]+ )*PRIVATE KEY-----/],
		["token GitHub", /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{30,})\b/],
		["clave de acceso AWS", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
		["token de servicio", /\b(?:sk_live_[A-Za-z0-9]{16,}|xox[baprs]-[A-Za-z0-9-]{20,})\b/],
		[
			"credencial literal",
			/["']?(?:api[_-]?key|client[_-]?secret|access[_-]?token|password|authorization)["']?\s*[:=]\s*["'][^"'\r\n]{8,}["']/i,
		],
		["variable de entorno en frontend", /\bprocess\.env\b|\bimport\.meta\.env\b/],
	];

	for (const [reason, pattern] of forbidden) {
		if (pattern.test(content)) {
			throw new Error(`${file}: ${reason} no permitido en contenido público.`);
		}
	}
}
