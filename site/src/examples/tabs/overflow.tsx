import { Tabs } from "@senvenli/react/navigation";

const SECTIONS = ["Summary", "Revenue", "Fleet", "Customers", "Damage", "Payments", "Exports"];

// A phone-width frame: the row scrolls by swipe or trackpad, the fade shows which way more tabs are, and the
// selected tab ("Damage") starts scrolled into view.
export default function Example() {
  return (
    <div className="w-80 max-w-full">
      <Tabs
        aria-label="Report"
        defaultSelectedKey="damage"
        items={SECTIONS.map((label) => ({ id: label.toLowerCase(), label, panel: <p className="text-body text-ds-text-subtle">{label} for the chosen month.</p> }))}
      />
    </div>
  );
}
