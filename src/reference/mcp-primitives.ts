/**
 * Les trois primitives d'un serveur MCP et qui les déclenche.
 * La colonne « piloté par » est la convention du protocole MCP : la page MCP de Claude Code ne l'énonce pas ainsi.
 */
export const MCP_PRIMITIVES = {
  tools: {
    drivenBy: "le modèle",
    list: "tools/list",
    use: "tools/call",
    inClaudeCode: "Claude choisit de les appeler ; règles de permission `mcp__serveur__outil`",
  },
  prompts: {
    drivenBy: "l'utilisateur",
    list: "prompts/list",
    use: "prompts/get",
    inClaudeCode: "commandes slash : menu `/serveur:prompt (MCP)`, ou saisie `/mcp__serveur__prompt arg1 arg2`",
  },
  resources: {
    drivenBy: "l'utilisateur ou l'application",
    list: "resources/list",
    use: "resources/read",
    inClaudeCode: "référencées avec `@serveur:protocole://chemin` ; en mode `-p`, la mention reste du texte brut",
  },
} as const;
