import { SpanChart } from "@senvenli/react/charts";

// Made-up data: a fictional career at fictional companies.
export default function Example() {
  return (
    <SpanChart
      aria-label="A fictional career from 2012 to today"
      summary="Support 2012 to 2016, engineering 2016 to 2021, engineering manager 2021 to 2024, consultant from 2023."
      domain={{ start: 2012, end: 2026 }}
      ticks={[2012, 2015, 2018, 2021, 2026]}
      referenceLine={{ value: 2021, label: "2021", before: "Building", after: "Managing" }}
      data={[
        { id: "support", label: "Support", start: 2012, end: 2016, tone: "neutral", detail: "Acme Corp, Globex" },
        { id: "engineering", label: "Engineering", start: 2016, end: 2021, tone: "neutral", detail: "Initech, Umbrella Labs" },
        { id: "manager", label: "Engineering manager", start: 2021, end: 2024.5, detail: "Northwind Traders" },
        { id: "consultant", label: "Consultant", start: 2023, detail: "Independent" },
      ]}
    />
  );
}
