import { ThemeSwitcher } from "@senvenli/react/action";
import { TagGroup } from "@senvenli/react/selection";

const ITEMS = ["Blue", "Red", "In stock", "Under $50", "Free delivery", "New", "Oak", "Large", "Small"].map((label) => ({ id: label, label }));

/** Enough removable tags for two rows on a phone, and the three theme buttons. */
export default function TouchAreas() {
  return (
    <div className="flex flex-col items-start gap-ds-400 p-ds-300">
      <TagGroup label="Filters" items={ITEMS} onRemove={() => {}} />
      <ThemeSwitcher />
    </div>
  );
}
