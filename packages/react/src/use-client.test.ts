import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

// A module that creates a context or calls a React hook must be a client module, or a Next.js App Router server
// component that imports its entry point fails at build ("createContext is not a function").
const root = path.dirname(fileURLToPath(import.meta.url));
// React's hooks and context, and any hook of ours or React Aria's (`useLocale`, `useComponentDefaults`): `use` + a capital.
const CLIENT_ONLY = /\b(?:React\.)?(?:createContext\s*[<(]|use[A-Z][A-Za-z]*\s*[<(])/;

function sources(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === "manifest" ? [] : sources(file);
    return /\.(ts|tsx)$/.test(entry.name) && !/\.test\.tsx?$/.test(entry.name) ? [file] : [];
  });
}

describe("client modules", () => {
  it('every module that creates a context or calls a hook starts with "use client"', () => {
    const missing = sources(root).filter((file) => {
      const source = fs.readFileSync(file, "utf8");
      return CLIENT_ONLY.test(source) && !/^\s*(?:\/\/[^\n]*\n\s*|\/\*[\s\S]*?\*\/\s*)*["']use client["']/.test(source);
    });
    expect(missing.map((file) => path.relative(root, file))).toEqual([]);
  });
});
