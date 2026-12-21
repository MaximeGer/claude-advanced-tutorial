import { ALL_CLI_FLAGS, CLI_SHORT_FLAGS } from "./reference/cli-flags.js";

/** Normalise `-p` → `--print` et signale les options inconnues. */
export function classifyFlag(arg: string): { flag: string } | { unknown: string } {
  const name = arg.split("=")[0]!;
  const long = CLI_SHORT_FLAGS[name] ?? name;
  return ALL_CLI_FLAGS.includes(long) ? { flag: long } : { unknown: arg };
}
