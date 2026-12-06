// @vitest-environment jsdom
import axe from "axe-core";
import { cleanup, render } from "@testing-library/react";
import { DesignSystemProvider } from "@senvenli/react";
import type { ComponentType } from "react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

/**
 * Every docs example, rendered in the browser DOM (jsdom) and checked with axe-core. Examples are the
 * components as people use them, so a rule they break is a rule apps break.
 *
 * Rules jsdom cannot judge are off: colour contrast needs layout and computed colours (the theme engine proves
 * AA separately), and page-level rules (one main landmark, a level-one heading, content in landmarks) belong to
 * a page, not to an example rendered on its own.
 */
const examples = import.meta.glob<ComponentType>("../src/examples/*/*.tsx", { import: "default", eager: true });

const RULES_OFF = ["color-contrast", "color-contrast-enhanced", "region", "landmark-one-main", "page-has-heading-one", "bypass"];

/**
 * React Aria writes `role="meter progressbar"`: ARIA's fallback list, so readers without the newer meter role get a
 * progressbar. axe reads only a single role, finds none, and calls the value attributes disallowed. Both roles
 * allow them, so only that finding is dropped; any other attribute on those nodes, or any other role, still fails.
 */
function isRoleFallback(rule: string, node: { html: string; failureSummary?: string }) {
  if (rule !== "aria-allowed-attr" || !/^<[^>]*\srole="meter progressbar"/.test(node.html)) return false;
  const named = node.failureSummary?.match(/aria-[a-z]+(?==)/g) ?? [];
  return named.length > 0 && named.every((attribute) => attribute.startsWith("aria-value"));
}

beforeAll(() => {
  // What jsdom lacks and the components reach for.
  globalThis.CSS ??= {} as typeof CSS;
  CSS.escape ??= (value: string) => value.replace(/[^\w-]/g, (char) => `\\${char}`);
  CSS.supports ??= () => false;
  window.matchMedia ??= ((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as unknown as typeof ResizeObserver;
  globalThis.IntersectionObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  } as unknown as typeof IntersectionObserver;
  Element.prototype.scrollIntoView ??= () => {};
  HTMLCanvasElement.prototype.getContext ??= (() => null) as never;
});
afterEach(() => cleanup());

const entries = Object.entries(examples)
  .map(([path, Example]) => [path.replace("../src/examples/", "").replace(/\.tsx$/, ""), Example] as const)
  .filter(([id]) => !id.endsWith("/index") && !id.startsWith("registry"))
  .sort(([a], [b]) => a.localeCompare(b));

describe("docs examples pass axe", { timeout: 30_000 }, () => {
  it.each(entries)("%s", async (_id, Example) => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { container } = render(
      <DesignSystemProvider locale="en">
        <Example />
      </DesignSystemProvider>,
    );
    const result = await axe.run(container, { rules: Object.fromEntries(RULES_OFF.map((rule) => [rule, { enabled: false }])) });
    const found = result.violations
      .map((violation) => ({ ...violation, nodes: violation.nodes.filter((node) => !isRoleFallback(violation.id, node)) }))
      .filter((violation) => violation.nodes.length > 0)
      .map((violation) => `${violation.id} (${violation.impact}): ${violation.nodes.map((node) => `${node.html.slice(0, 200)} :: ${node.failureSummary?.replace(/\n/g, " ")}`).slice(0, 2).join(" | ")}`);
    expect(found).toEqual([]);
  });
});
