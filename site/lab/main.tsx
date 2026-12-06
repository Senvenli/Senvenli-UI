import { DesignSystemProvider } from "@senvenli/react";
import type { ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "./lab.css";

/**
 * One docs example on its own, on the same stage the docs page draws it on: `?id=button/sizes&theme=dark`.
 * Used only by the visual lab (Playwright); not part of the site.
 */
const examples = import.meta.glob<ComponentType>("../src/examples/*/*.tsx", { import: "default", eager: true });

const params = new URLSearchParams(window.location.search);
const id = params.get("id") ?? "";
document.documentElement.setAttribute("data-theme", params.get("theme") === "dark" ? "dark" : "light");
const Example = examples[`../src/examples/${id}.tsx`];

function Lab() {
  if (!Example) return <p data-slot="lab-missing">No example {id}</p>;
  return (
    <DesignSystemProvider locale="en" navigate={() => {}}>
      <main className="min-h-screen bg-ds-surface p-ds-300 text-ds-text">
        <div data-slot="example-block" className="flex flex-col rounded-ds-xlarge bg-ds-surface-sunken p-ds-100">
          <div data-slot="example-stage" className="flex min-h-40 items-center justify-center overflow-x-auto rounded-ds-large bg-ds-surface-raised p-ds-500">
            <div className="min-w-0">
              <Example />
            </div>
          </div>
        </div>
      </main>
    </DesignSystemProvider>
  );
}

createRoot(document.getElementById("root")!).render(<Lab />);
void document.fonts.ready.then(() => requestAnimationFrame(() => requestAnimationFrame(() => document.body.setAttribute("data-lab-ready", ""))));
