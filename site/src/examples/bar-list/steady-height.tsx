import { BarList } from "@senvenli/react/charts";

const PAGES = [
  { name: "/pricing", value: 240 },
  { name: "/contact", value: 96 },
];

export default function Example() {
  return (
    <div className="grid w-[52rem] max-w-full grid-cols-1 gap-ds-300 sm:grid-cols-3">
      <BarList title="Loading" data={[]} minRows={5} isLoading />
      <BarList title="Two pages" data={PAGES} minRows={5} />
      <BarList title="No pages" data={[]} minRows={5} emptyState="No visits in this period." />
    </div>
  );
}
