import { CalendarDateTime } from "@internationalized/date";
import { DatePicker } from "@senvenli/react/date";

export default function Example() {
  return (
    <DatePicker
      label="Appointment"
      description="Times are in the clinic's zone."
      granularity="hour"
      // Arrow keys move the minutes in quarter hours; a typed 10:07 stays 10:07.
      minuteStep={15}
      defaultValue={new CalendarDateTime(2026, 3, 18, 9, 30)}
      timeZone="Europe/Lisbon"
    />
  );
}
