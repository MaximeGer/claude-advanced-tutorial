import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseFrontmatter } from "../src/frontmatter.js";

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const EX = join(ROOT, "examples");
export const readJson = (p: string) => JSON.parse(readFileSync(join(EX, p), "utf8"));
export const readMd = (p: string) => parseFrontmatter(readFileSync(join(EX, p), "utf8"));
