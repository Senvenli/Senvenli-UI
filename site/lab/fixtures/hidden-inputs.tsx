import type { ComponentType } from "react";

const examples = import.meta.glob<ComponentType>("../../src/examples/*/*.tsx", { import: "default", eager: true });

/**
 * One docs example at the end of a long form, in a dialog that is not ours: a fixed overlay that can scroll, and in it
 * a scroll area without a position. A visually hidden input that its control doesn't contain is placed against the
 * overlay here. Our own Dialog has a positioned body, which hides that fault. `name` is the example, as `radio/cards`.
 */
export default function HiddenInputs({ name }: { name: string }) {
  const Example = examples[`../../src/examples/${name}.tsx`];
  if (!Example) return <p data-slot="lab-missing">No example {name}</p>;
  return (
    <div data-testid="overlay" className="fixed inset-0 grid place-items-center overflow-y-auto bg-ds-blanket p-ds-300">
      <div data-testid="box" className="flex max-h-[calc(100dvh-3rem)] w-full max-w-3xl flex-col overflow-hidden rounded-ds-xlarge bg-ds-surface-overlay text-ds-text">
        <div data-testid="scroller" className="min-h-0 flex-1 overflow-y-auto p-ds-300">
          <div aria-hidden className="h-[1600px]" />
          <div data-testid="control" className="min-w-0">
            <Example />
          </div>
        </div>
      </div>
    </div>
  );
}
