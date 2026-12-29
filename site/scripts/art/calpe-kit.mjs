// What the scripts for Calpe share.
import { readFileSync, writeFileSync } from "node:fs";
const file = new URL("../../../places/es/calpe/place.json", import.meta.url).pathname;
/** Writes cuts into the ground in place.json, one piece of floor to a line, so nothing else in the file changes. Cuts that `own` doesn't name belong to another drawing and stay. */
export function putPits(own, pits) {
  const text = readFileSync(file, "utf8"), all = [...(JSON.parse(text).pits ?? []).filter((p) => !own(p.name)), ...pits];
  const lines = `  "pits": [\n${all.map((p) => `    {\n      "name": ${JSON.stringify(p.name)},\n      "edge": ${JSON.stringify(p.edge)},\n      "floor": [\n${p.floor.map((f) => `        ${JSON.stringify(f)}`).join(",\n")}\n      ]\n    }`).join(",\n")}\n  ],\n`;
  writeFileSync(file, text.replace(/ {2}"pits": \[\n[^]*?\n {2}\],\n/, "").replace('  "sources": [', () => `${lines}  "sources": [`));
}
