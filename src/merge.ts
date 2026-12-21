import { SETTINGS_LAYERS, type SettingsLayer } from "./reference/settings-files.js";

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);

/** Fusion de deux couches : `high` gagne. Objets fusionnés récursivement, tableaux cumulés (sans doublon). */
export function mergeTwo(low: Obj, high: Obj): Obj {
  const out: Obj = { ...low };
  for (const [k, hv] of Object.entries(high)) {
    const lv = out[k];
    if (Array.isArray(lv) && Array.isArray(hv)) out[k] = [...new Set([...lv, ...hv].map((x) => JSON.stringify(x)))].map((s) => JSON.parse(s));
    else if (isObj(lv) && isObj(hv)) out[k] = mergeTwo(lv, hv);
    else out[k] = hv;
  }
  return out;
}

/**
 * Applique la priorité managed > cli > local > project > user.
 * Simplification pédagogique : le doc mentionne « quelques exceptions » au cumul des listes.
 */
export function mergeSettings(layers: Partial<Record<SettingsLayer, Obj>>): Obj {
  let acc: Obj = {};
  for (const layer of [...SETTINGS_LAYERS].reverse()) {
    const l = layers[layer];
    if (l) acc = mergeTwo(acc, l);
  }
  return acc;
}
