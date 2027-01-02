import type { ExampleMeta } from "../types";

export default [
  { id: "customers", title: "Rows", description: "The default `stack` layout: a title, a line of context, a visual at the start and a status at the end." },
  { id: "sections", title: "Rows in sections", description: "Rows from data, grouped under small headers." },
  { id: "selection", title: "Picking a set", description: "A checkbox per row, for acting on several at once." },
  { id: "one-open-row", title: "One open row", description: "`replace` selection with no checkboxes, for a list beside the record it opens." },
  { id: "product-photos", title: "Tiles: product photos", description: "`layout=\"grid\"`: tiles people know by their picture, picked as a set." },
  { id: "reorder", title: "Reordering", description: "Drag a tile or use its handle from the keyboard; the tile's own buttons do the same on touch." },
  { id: "photo-manager", title: "A photo manager", description: "Drop files on the grid or the drop zone, watch them upload, reorder, crop, and make one the cover (always the first photo)." },
  { id: "documents", title: "Tiles that open", description: "An icon as the media, and a press or Enter that opens the tile." },
  { id: "radius", title: "Radius", description: "`radius` on every tile (and on a stack list's frame); `full` stops at the largest surface corner." },
  { id: "flat", title: "Rows without a box", description: "`variant=\"flat\"` drops the box, for a list right on the page or inside a card." },
] satisfies ExampleMeta[];
