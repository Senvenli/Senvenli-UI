import { Button } from "@senvenli/react/action";
import { Input } from "@senvenli/react/form";
import { Command, Dialog, Drawer } from "@senvenli/react/overlay";
import { Checkbox, Select, Switch } from "@senvenli/react/selection";
import { NavPanel } from "../../../packages/react/src/navigation/nav-panel";

/** A form taller than any screen, with the controls that keep a visually hidden input beside them. */
function LongForm() {
  return (
    <div className="flex flex-col gap-ds-200">
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className="flex flex-col gap-ds-100">
          <Input label={`Name ${i + 1}`} />
          <Select label={`Plan ${i + 1}`} defaultSelectedKey="a" items={[{ id: "a", label: "Basic" }, { id: "b", label: "Plus" }]} />
          <Checkbox>{`Option ${i + 1}`}</Checkbox>
          <Switch>{`Setting ${i + 1}`}</Switch>
        </div>
      ))}
    </div>
  );
}

const pages = Array.from({ length: 60 }, (_, i) => ({ id: `p${i}`, label: `Page ${i + 1}`, kind: "page" as const }));

const action = { label: "Save" };
const fixtures: Record<string, () => React.ReactNode> = {
  dialog: () => <Dialog defaultOpen title="Edit plan" primaryAction={action}><LongForm /></Dialog>,
  "dialog-no-footer": () => <Dialog defaultOpen title="Edit plan" secondaryAction={null}><LongForm /></Dialog>,
  "dialog-fullscreen": () => <Dialog defaultOpen size="fullscreen" title="Edit plan" primaryAction={action}><LongForm /></Dialog>,
  "dialog-fullscreen-no-footer": () => <Dialog defaultOpen size="fullscreen" title="Edit plan" secondaryAction={null}><LongForm /></Dialog>,
  "drawer-end": () => <Drawer defaultOpen title="Edit plan" footer={<Button>Save</Button>}><LongForm /></Drawer>,
  "drawer-bottom": () => <Drawer defaultOpen position="bottom" title="Edit plan" footer={<Button>Save</Button>}><LongForm /></Drawer>,
  "nav-panel": () => <NavPanel isOpen onOpenChange={() => {}} label="Menu" side="start" slot="navbar" header="Menu"><LongForm /></NavPanel>,
  command: () => <Command defaultOpen groups={[]} recent={pages} onSelect={() => {}} />,
};

export default function OverlayScroll({ name }: { name: string }) {
  return fixtures[name]?.() ?? <p data-slot="lab-missing">No fixture {name}</p>;
}
