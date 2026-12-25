import type { ExampleMeta } from "../types";

export default [
  { id: "quarterly-revenue", title: "Revenue by quarter", description: "One series against last year's, side by side." },
  { id: "stacked", title: "Stacked", description: "Parts of each period's total; at most five parts per stack." },
  { id: "stacked-gains-and-losses", title: "Stacked: Gains and losses", description: "Negative parts stack down from zero and positive parts up, so the two sides diverge." },
  { id: "stacked-colors", title: "Stacked: Colors with meaning", description: "`colors` gives a series a chart token by name: gains in the brand color and its light tint, losses in two neutral steps. The others keep the order's colors." },
  { id: "percent", title: "Percent", description: "Each period's parts as shares of 100%, on an axis of even quarters." },
  { id: "horizontal", title: "Horizontal", description: "Long category names, ranked by value with the figure at the bar's end." },
  { id: "share-at-bar-end", title: "A share at the bar's end", description: "`valueFormatter` adds each plan's share; `axisValueFormatter` keeps it off the axis." },
  { id: "target", title: "With a target line", description: "Whole counts on the axis and a reference line to read them against." },
  { id: "waterfall-revenue-to-profit", title: "Waterfall: From revenue to profit", description: "An opening total, the changes in order, and the closing total." },
  { id: "waterfall-net-change", title: "Waterfall: A net change", description: "Without a start, the running total begins at zero." },
] satisfies ExampleMeta[];
