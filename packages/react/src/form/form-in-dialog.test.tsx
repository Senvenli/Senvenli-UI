import * as React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { createPortal } from "react-dom";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Form, Input } from "./index";

afterEach(cleanup);

// A dialog renders in a portal: its DOM is outside the form, but React still bubbles its events through it.
function Nested({ onOuter, onInner, onOuterReset }: { onOuter: () => void; onInner: () => void; onOuterReset?: () => void }) {
  return (
    <DesignSystemProvider>
      <Form id="order" aria-label="Order" onSubmit={(event) => { event.preventDefault(); onOuter(); }} onReset={onOuterReset}>
        <Input label="Reference" isRequired />
        {createPortal(
          <Form aria-label="Customer" onSubmit={(event) => { event.preventDefault(); onInner(); }}>
            <Input label="Name" />
          </Form>,
          document.body,
        )}
      </Form>
    </DesignSystemProvider>
  );
}

describe("a Form in a dialog opened from a Form", () => {
  it("submits alone: the outer form neither runs nor shows its errors", () => {
    const [outer, inner] = [vi.fn(), vi.fn()];
    render(<Nested onOuter={outer} onInner={inner} />);
    fireEvent.submit(screen.getByRole("form", { name: "Customer" }));
    expect(inner).toHaveBeenCalledTimes(1);
    expect(outer).not.toHaveBeenCalled();
    expect(screen.getByRole("textbox", { name: /Reference/ }).getAttribute("aria-invalid")).not.toBe("true");
  });

  it("takes nothing over from the outer form", () => {
    render(<Nested onOuter={vi.fn()} onInner={vi.fn()} />);
    expect(screen.getByRole("form", { name: "Order" }).id).toBe("order");
    expect(screen.getByRole("form", { name: "Customer" }).id).not.toBe("order");
  });

  it("resets alone", () => {
    const reset = vi.fn();
    render(<Nested onOuter={vi.fn()} onInner={vi.fn()} onOuterReset={reset} />);
    fireEvent.reset(screen.getByRole("form", { name: "Customer" }));
    expect(reset).not.toHaveBeenCalled();
    fireEvent.reset(screen.getByRole("form", { name: "Order" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("the outer form still submits itself", () => {
    const outer = vi.fn();
    render(<Nested onOuter={outer} onInner={vi.fn()} />);
    fireEvent.change(screen.getByRole("textbox", { name: /Reference/ }), { target: { value: "ORD-482" } });
    fireEvent.submit(screen.getByRole("form", { name: "Order" }));
    expect(outer).toHaveBeenCalledTimes(1);
  });
});
