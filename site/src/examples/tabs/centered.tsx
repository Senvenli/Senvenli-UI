import { Tabs } from "@senvenli/react/navigation";

// Centred tabs in a wide row: the rule runs the full width, the tabs sit in the middle. "Forecast" is not open on this plan: it is disabled, and its
// aria-label says why, so a screen reader hears more than the word on the tab.
export default function Example() {
  return (
    <div className="w-[36rem] max-w-full">
      <Tabs
        aria-label="Report"
        justify="center"
        items={[
          { id: "summary", label: "Summary", panel: <p className="text-body text-ds-text-subtle">Totals for the chosen month.</p> },
          { id: "trends", label: "Trends", panel: <p className="text-body text-ds-text-subtle">Month by month.</p> },
          { id: "forecast", label: "Forecast", isDisabled: true, "aria-label": "Forecast, locked", panel: <p>Forecast</p> },
        ]}
      />
    </div>
  );
}
