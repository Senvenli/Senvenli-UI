import { execFileSync } from "node:child_process";
import fs from "node:fs";
import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { iconNames as lowestNames } from "lucide-react/dynamic";
import * as newest from "lucide-react-newest";
import { iconNames as newestNames } from "lucide-react-newest/dynamic";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * The peer range spans many Lucide releases and Lucide renames icons in minor ones. icon.test.tsx runs on the lowest
 * supported version; here the same module runs on the newest tested one, and on a version between the two.
 */
const here = (file: string) => new URL(file, import.meta.url);
const pascal = (name: string) => name.split("-").map((part) => part[0].toUpperCase() + part.slice(1)).join("");
const exported = newest as unknown as Record<string, unknown>;

async function iconWith(icons: Record<string, unknown>) {
  vi.resetModules();
  vi.doMock("lucide-react", () => ({ icons }));
  return import("./icon");
}

beforeEach(() => void vi.spyOn(console, "warn").mockImplementation(() => {}));
afterEach(() => {
  cleanup();
  vi.doUnmock("lucide-react");
  vi.restoreAllMocks();
});

describe("Icon on the newest tested Lucide", () => {
  it("draws every name of the lowest version, so every name the components use", async () => {
    const { resolveIcon } = await iconWith(newest.icons);
    expect(lowestNames.filter((name) => !resolveIcon(name))).toEqual([]);
  });

  it("draws every name of the newest version, each with Lucide's own icon for it", async () => {
    const { resolveIcon } = await iconWith(newest.icons);
    expect(newestNames.filter((name) => resolveIcon(name as never) !== exported[pascal(name)])).toEqual([]);
    expect(newestNames.length).toBeGreaterThan(lowestNames.length);
  });

  it("renders a renamed icon as an svg, with no warning", async () => {
    const { Icon } = await iconWith(newest.icons);
    render(<><Icon name="building-2" /><Icon name="trash-2" /><Icon name="triangle-alert" /><Icon name="alert-triangle" /></>);
    for (const icon of document.querySelectorAll("[data-icon]")) expect(icon.tagName.toLowerCase(), icon.getAttribute("data-icon")!).toBe("svg");
    expect(document.querySelectorAll("[data-icon]")).toHaveLength(4);
    expect(console.warn).not.toHaveBeenCalled();
  });

  it("still has no icon for a name Lucide never had", async () => {
    const { resolveIcon } = await iconWith(newest.icons);
    for (const name of ["not-an-icon", "constructor", "__proto__"]) expect(resolveIcon(name as never), name).toBeUndefined();
  });
});

describe("Icon between the two versions", () => {
  it("follows an icon that was renamed twice to the name it has at that point", async () => {
    const between = () => null;
    const { resolveIcon } = await iconWith({ TrianglesCenterlineDashedHorizontal: between });
    expect(resolveIcon("flip-horizontal-2")).toBe(between);
  });
});

describe("the rename table", () => {
  it("covers the whole peer range: the range ends right after the newest tested version", () => {
    const { peerDependencies, devDependencies } = JSON.parse(fs.readFileSync(here("../../package.json"), "utf8")) as Record<string, Record<string, string>>;
    const [major, minor] = devDependencies["lucide-react-newest"].replace("npm:lucide-react@", "").split(".").map(Number);
    expect(peerDependencies["lucide-react"]).toBe(`>=${devDependencies["lucide-react"]} <${major}.${minor + 1}.0`);
  });

  it("matches the installed versions", () => {
    const fresh = execFileSync(process.execPath, [here("../../scripts/build-icon-renames.mjs").pathname, "--stdout"], { encoding: "utf8" });
    expect(fresh).toBe(fs.readFileSync(here("./icon-renames.ts"), "utf8"));
  });
});
