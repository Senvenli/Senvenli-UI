import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DesignSystemProvider } from "../provider";
import { FieldGroup } from "./field-group";
import { Input } from "./input";

afterEach(cleanup);

describe("FieldGroup width (SUI-70)", () => {
  it("fills its parent, so a flex or centred parent does not shrink it to nothing", () => {
    const { container } = render(
      <DesignSystemProvider locale="en" navigate={vi.fn()}>
        <div className="flex justify-center">
          <FieldGroup aria-label="Find a quillet spot">
            <Input label="Where" />
            <Input label="Shelf" />
          </FieldGroup>
        </div>
      </DesignSystemProvider>,
    );
    const root = container.querySelector('[data-slot="field-group-root"]');
    expect(root).not.toBeNull();
    expect(root!.classList.contains("w-full")).toBe(true);
    // It still measures itself, so its segments can stack.
    expect(root!.classList.contains("@container")).toBe(true);
  });
});
