import type { ExampleMeta } from "../types";

export default [
  { id: "basic", title: "Longer text", description: "Grows with its content, then scrolls." },
  { id: "long-document", title: "A long document", description: "`minRows` opens it at ten lines and `maxRows=\"none\"` lets it grow with the text, so the page scrolls rather than a box inside it." },
  { id: "character-limit", title: "With a limit", description: "`maxLength` shows the count; text past it is kept and marks the field invalid." },
  { id: "invalid", title: "Invalid", description: "The error says what is missing." },
] satisfies ExampleMeta[];
