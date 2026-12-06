import { DesignSystemProvider } from "@senvenli/react";
import { parseDate, MonthPicker } from "@senvenli/react/date";

export default function Example() {
  return (
    <DesignSystemProvider locale="tr-TR">
      <MonthPicker label="Rapor ayı" defaultValue={parseDate("2026-11-01")} />
    </DesignSystemProvider>
  );
}
