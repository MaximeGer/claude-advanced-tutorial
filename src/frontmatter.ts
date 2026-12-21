import { parse } from "yaml";

export interface Parsed {
  data: Record<string, unknown>;
  body: string;
  hasFrontmatter: boolean;
}

/** Sépare l'en-tête YAML (`---` … `---`) du corps Markdown. */
export function parseFrontmatter(text: string): Parsed {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return { data: {}, body: text, hasFrontmatter: false };
  const data = parse(m[1] ?? "") ?? {};
  if (typeof data !== "object" || Array.isArray(data)) throw new Error("L'en-tête YAML doit être un objet");
  return { data: data as Record<string, unknown>, body: m[2] ?? "", hasFrontmatter: true };
}
