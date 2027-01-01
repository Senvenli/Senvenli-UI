import { useEffect, useState } from "react";
import { Input, TextArea } from "@senvenli/react/form";
import { AlertDialog, Dialog } from "@senvenli/react/overlay";

/** Dialogs with and without fields, for how they sit on a phone and what turning it keeps. */

function Fields({ count = 12 }: { count?: number }) {
  return (
    <div className="flex flex-col gap-ds-200">
      {Array.from({ length: count }, (_, i) => <Input key={i} label={`Name ${i + 1}`} />)}
      <TextArea label="Note" />
    </div>
  );
}

/** The fields come a moment after the dialog opened, as from a request. */
function LateFields() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setReady(true), 300);
    return () => clearTimeout(timer);
  }, []);
  return ready ? <Fields count={2} /> : <p>Loading</p>;
}

const save = { label: "Save" };
const fixtures: Record<string, () => React.ReactNode> = {
  form: () => <Dialog defaultOpen size="large" title="Edit project" primaryAction={save}><Fields /></Dialog>,
  text: () => <Dialog defaultOpen title="About this project" primaryAction={save}><p>Nothing to fill in.</p></Dialog>,
  late: () => <Dialog defaultOpen title="Edit project" primaryAction={save}><LateFields /></Dialog>,
  "late-fullscreen": () => <Dialog defaultOpen phoneLayout="fullscreen" title="Edit project" primaryAction={save}><LateFields /></Dialog>,
  question: () => (
    <Dialog defaultOpen title="Edit project" primaryAction={save}>
      <Fields count={2} />
      <AlertDialog defaultOpen title="Discard changes?" confirmLabel="Discard" onConfirm={() => {}}>Your changes are lost.</AlertDialog>
    </Dialog>
  ),
};

export default function DialogPhone({ name }: { name: string }) {
  return fixtures[name]?.() ?? <p data-slot="lab-missing">No fixture {name}</p>;
}
