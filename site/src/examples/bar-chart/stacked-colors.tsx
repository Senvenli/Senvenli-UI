import { BarChart } from "@senvenli/react/charts";

// Colors that carry meaning: gains in the brand color and its light tint, losses in two neutral steps.
const MEMBERS = [
  { month: "Jan", joined: 120, upgraded: 40, downgraded: -25, left: -60 },
  { month: "Feb", joined: 140, upgraded: 35, downgraded: -30, left: -70 },
  { month: "Mar", joined: 95, upgraded: 50, downgraded: -40, left: -105 },
  { month: "Apr", joined: 160, upgraded: 45, downgraded: -20, left: -65 },
  { month: "May", joined: 175, upgraded: 60, downgraded: -35, left: -80 },
  { month: "Jun", joined: 150, upgraded: 55, downgraded: -45, left: -90 },
];

export default function Example() {
  return (
    <BarChart
      type="stacked"
      title="Members gained and lost"
      period="Jan–Jun 2026"
      data={MEMBERS}
      index="month"
      categories={["joined", "upgraded", "downgraded", "left"]}
      labels={{ joined: "Joined", upgraded: "Upgraded", downgraded: "Downgraded", left: "Left" }}
      colors={{ joined: "chart-1", upgraded: "chart-1-subtle", downgraded: "chart-neutral-subtle", left: "chart-neutral-bold" }}
      allowDecimals={false}
    />
  );
}
