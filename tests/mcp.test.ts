import { describe, expect, it } from "vitest";
import { MCP_SCOPES, MCP_SCOPE_STORAGE, MCP_TRANSPORTS, expandEnv, expandServer, mcpJsonSchema, mcpServerSchema } from "../src/index.js";
import { readJson } from "./helpers.js";

describe(".mcp.json", () => {
  it("l'exemple est valide", () => expect(mcpJsonSchema.safeParse(readJson("project/.mcp.json")).success).toBe(true));
  it("stdio : command seul suffit", () => expect(mcpServerSchema.safeParse({ command: "node" }).success).toBe(true));
  it("stdio explicite", () => expect(mcpServerSchema.safeParse({ type: "stdio", command: "node", args: ["a"], env: { A: "b" } }).success).toBe(true));
  it.each(["http", "sse", "ws"])("distant %s avec url", (type) =>
    expect(mcpServerSchema.safeParse({ type, url: "https://x/y", headers: { A: "b" }, headersHelper: "./h.sh" }).success).toBe(true));
  it("url sans type est refusée (type obligatoire avec url)", () => {
    expect(mcpServerSchema.safeParse({ url: "https://x/y" }).success).toBe(false);
  });
  it("command et url mélangés sont refusés", () => {
    expect(mcpServerSchema.safeParse({ type: "http", url: "https://x", command: "node" }).success).toBe(false);
  });
  it("transport inconnu refusé", () => expect(mcpServerSchema.safeParse({ type: "grpc", url: "x" }).success).toBe(false));
  it("timeout en ms, entier positif", () => {
    expect(mcpServerSchema.safeParse({ command: "x", timeout: 5000 }).success).toBe(true);
    expect(mcpServerSchema.safeParse({ command: "x", timeout: -1 }).success).toBe(false);
  });
  it("alwaysLoad et discoveryCache", () => {
    expect(mcpServerSchema.safeParse({ command: "x", alwaysLoad: true, discoveryCache: false }).success).toBe(true);
  });
  it("transports connus", () => expect(MCP_TRANSPORTS).toEqual(["stdio", "http", "sse", "ws"]));
  it.each(MCP_SCOPES)("portée %s a un stockage documenté", (s) => expect(MCP_SCOPE_STORAGE[s]).toBeTruthy());
});

describe("expansion ${VAR} / ${VAR:-défaut}", () => {
  it("variable définie", () => expect(expandEnv("a-${X}-b", { X: "1" })).toBe("a-1-b"));
  it("défaut utilisé si absente", () => expect(expandEnv("${X:-def}", {})).toBe("def"));
  it("défaut ignoré si définie", () => expect(expandEnv("${X:-def}", { X: "v" })).toBe("v"));
  it("défaut utilisé si vide", () => expect(expandEnv("${X:-def}", { X: "" })).toBe("def"));
  it("absente sans défaut → erreur", () => expect(() => expandEnv("${X}", {})).toThrow(/X/));
  it("plusieurs occurrences", () => expect(expandEnv("${A}${B:-z}${A}", { A: "a" })).toBe("aza"));

  it("serveur stdio : command, args, env", () => {
    const s = mcpServerSchema.parse({ command: "${C}", args: ["${A:-x}"], env: { T: "${T}" } });
    expect(expandServer(s, { C: "node", T: "tok" })).toMatchObject({ command: "node", args: ["x"], env: { T: "tok" } });
  });
  it("serveur distant : url et headers", () => {
    const s = mcpServerSchema.parse({ type: "http", url: "${U}", headers: { A: "Bearer ${T}" } });
    expect(expandServer(s, { U: "https://h", T: "t" })).toMatchObject({ url: "https://h", headers: { A: "Bearer t" } });
  });
  it("l'exemple du dépôt s'expand avec des valeurs par défaut", () => {
    const json = mcpJsonSchema.parse(readJson("project/.mcp.json"));
    const out = expandServer(json.mcpServers["docs"]!, { DOCS_TOKEN: "t" }) as any;
    expect(out.url).toBe("https://docs.example.com/mcp");
    expect(out.headers.Authorization).toBe("Bearer t");
    expect(() => expandServer(json.mcpServers["local-tools"]!, {})).toThrow(/ACME_TOKEN/);
  });
});
