import type { ExampleMeta } from "../types";

export default [
  { id: "ratio", align: "stretch", title: "A fixed shape", description: "`ratio` keeps the box while the picture loads, so the page never jumps." },
  { id: "radius", align: "stretch", title: "Radius", description: "`radius`: none, small, medium (the design), large or full; the provider can set it for every component." },
  { id: "fallback", title: "When it cannot load", description: "A neutral tile with an icon, still named by the alt text." },
] satisfies ExampleMeta[];
