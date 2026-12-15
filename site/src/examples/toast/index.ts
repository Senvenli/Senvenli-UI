import type { ExampleMeta } from "../types";

export default [
  { id: "confirm", title: "Say what just happened", description: "Call toast() from any handler; the provider already renders the region." },
  { id: "tones", title: "Tones", description: "Success, information and danger. A danger toast stays until it is dismissed." },
  { id: "action", title: "With an action", description: "One link at most: undo a reversible step, or view the result." },
  { id: "action-below", title: "The action below the message", description: "`actionPlacement=\"below\"`: the title and description take the toast's full width and the action sits under them at the inline end, for long copy or a long action label. The close button stays in the corner." },
  { id: "action-below-start", title: "The action below, at the start", description: "`actionPlacement=\"below-start\"` lines the action up with the message text; `below-end` (the same as `below`) puts it at the inline end. Both mirror in RTL." },
  { id: "undo-on-close", title: "Undo, then commit on close", description: "`onClose` runs once when the toast leaves, for any reason: commit a held-back delete there, once Undo can no longer be pressed." },
  { id: "dismiss", title: "Kept until dismissed", description: "A timeout of 0 keeps a toast until it is dismissed; its key dismisses it from code." },
  { id: "promise", title: "Following a promise", description: "`toast.promise`: a spinner while it runs, then the success or the error in place." },
] satisfies ExampleMeta[];
