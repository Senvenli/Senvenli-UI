import { BarChart } from "@senvenli/react/charts";

const PLANS = [
  { plan: "Starter", teams: 60 },
  { plan: "Growth", teams: 36 },
  { plan: "Enterprise", teams: 24 },
];
const total = PLANS.reduce((sum, row) => sum + row.teams, 0);
const percent = new Intl.NumberFormat("en", { style: "percent", maximumFractionDigits: 0 });

export default function Example() {
  // The share belongs to a bar, not to the axis: without axisValueFormatter the axis would end in "60 · 50%".
  return (
    <div className="w-[40rem] max-w-full">
      <BarChart
        layout="horizontal"
        title="Teams by plan"
        period="March 2026"
        data={PLANS}
        index="plan"
        categories={["teams"]}
        labels={{ teams: "Teams" }}
        indexLabel="Plan"
        valueFormatter={(value) => `${value} · ${percent.format(value / total)}`}
        axisValueFormatter={String}
      />
    </div>
  );
}
