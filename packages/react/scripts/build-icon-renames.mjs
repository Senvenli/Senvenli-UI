#!/usr/bin/env node
/**
 * Writes src/display/icon-renames.ts. Lucide renames icons in minor releases: the new name becomes the key in
 * `icons` and the old one lives on only as an export, so a lookup by the old key finds nothing. The table lists,
 * for each such key, the names the icon has had since the lowest supported version (devDependency `lucide-react`)
 * up to the newest tested one (devDependency `lucide-react-newest`), newest first.
 * Run after moving `lucide-react-newest`; src/display/icon-renames.test.tsx fails when the table is stale.
 */
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const lowest = require("lucide-react");
const newest = require("lucide-react-newest");
const { iconNames } = require("lucide-react-newest/dynamic");
const range = [require("lucide-react/package.json").version, require("lucide-react-newest/package.json").version];

const pascal = (name) => name.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("");
const aliasSource = fs.readFileSync(new URL("../src/display/icon-aliases.ts", import.meta.url), "utf8");
const aliases = new Map([...aliasSource.matchAll(/^ {2}"([^"]+)": "([^"]+)",$/gm)].map((match) => [match[1], match[2]]));

/** Each icon of the newest version with every name it answers to, its own name first. */
const namesOf = new Map(Object.entries(newest.icons).map(([key, icon]) => [icon, [key]]));
for (const name of iconNames) {
  const key = pascal(name);
  const names = namesOf.get(newest[key]);
  if (!names) throw new Error(`No icon in the newest lucide-react draws "${name}".`);
  if (!names.includes(key)) names.push(key);
}

const rows = new Map();
for (const name of iconNames) {
  const key = aliases.get(name) ?? pascal(name);
  if (newest.icons[key]) continue;
  // The current name always; of the others, not those that were already aliases in the lowest version.
  const later = namesOf.get(newest[pascal(name)]).filter((other, i) => other !== key && (i === 0 || !lowest[other] || lowest.icons[other]));
  rows.set(key, later);
}
const out =
  `// Generated from lucide-react ${range[0]} and ${range[1]} by scripts/build-icon-renames.mjs; do not edit.\n` +
  "// Keys that left Lucide's `icons` in that range, with the names the icon got since, newest first.\n" +
  "export const ICON_RENAMES: Readonly<Record<string, readonly string[]>> = {\n" +
  [...rows].sort(([a], [b]) => (a < b ? -1 : 1)).map(([key, names]) => `  ${key}: ${JSON.stringify(names).replaceAll(",", ", ")},\n`).join("") +
  "};\n";
if (process.argv.includes("--stdout")) process.stdout.write(out);
else {
  fs.writeFileSync(new URL("../src/display/icon-renames.ts", import.meta.url), out);
  console.log(`icon-renames.ts: ${rows.size} renamed keys`);
}
