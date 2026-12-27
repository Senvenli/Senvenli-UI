import { Stat, StatGroup } from "@senvenli/react/display";

export default function Example() {
  return (
    <div className="w-[52rem] max-w-full">
      <StatGroup aria-label="This month" variant="flat">
        <Stat label="Revenue" period="now" value="$2,485" help="Paid orders this month, before refunds." />
        <Stat label="Active customers" value="15" />
        <Stat label="Visitors" value="1,240" delta={{ value: "20%", direction: "up" }} comparison="vs. 1,030" />
        <Stat label="Orders per visit" value="25%" delta={{ value: "3 pts", direction: "up" }} comparison="vs. 22%" />
      </StatGroup>
    </div>
  );
}
