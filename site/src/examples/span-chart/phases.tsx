import { SpanChart } from "@senvenli/react/charts";

export default function Example() {
  return (
    <SpanChart
      title="Product phases"
      // Values are years; a period with no end is still running and is drawn to the axis end ("now").
      domain={{ start: 2019, end: 2026 }}
      referenceLine={{ value: 2022.5, label: "Launch", before: "Build", after: "Operate" }}
      data={[
        { id: "research", label: "Research", start: 2019, end: 2020.5, tone: "neutral", detail: "Interviews, prototypes" },
        { id: "build", label: "Build", start: 2020.5, end: 2022.5, tone: "neutral", detail: "Private beta with 40 teams" },
        { id: "growth", label: "Growth", start: 2022.5, end: 2025, detail: "Self-serve plans, partners" },
        { id: "platform", label: "Platform", start: 2024 },
      ]}
    />
  );
}
