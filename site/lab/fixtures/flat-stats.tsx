import { Stat, StatGroup } from "@senvenli/react/display";

/** Flat figures, plain and pressable, between two lines of text that show where the page's edges are. */
export default function FlatStats({ name }: { name: string }) {
  const pressable = name === "pressable";
  return (
    <div className="p-ds-200">
      <p data-testid="above">Above</p>
      <StatGroup aria-label="Month" variant="flat" selectionMode={pressable ? "single" : undefined}>
        <Stat id="a" label="Revenue" period="now" value="$2,485" help="Paid orders." />
        <Stat id="b" label="Active customers" value="15" />
        <Stat id="c" label="Visitors" value="1,240" delta={{ value: "20%", direction: "up" }} comparison="vs. 1,030" />
        <Stat id="d" label="Orders per visit" value="25%" delta={{ value: "3 pts", direction: "up" }} comparison="vs. 22%" />
      </StatGroup>
    </div>
  );
}
