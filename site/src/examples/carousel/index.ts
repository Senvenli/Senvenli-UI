import type { ExampleMeta } from "../types";

export default [
  { id: "photos", title: "Product photos", description: "Previous and next, dots, arrow keys and swipe; it never advances by itself." },
  { id: "thumbnails", title: "With thumbnails", description: "A strip under the frame picks an image directly; the dots then only indicate." },
  { id: "controlled", title: "Controlled", description: "The page owns the shown image, here to caption it." },
  { id: "composed", title: "Any content per slide", description: "`CarouselSlide` children: cards with a heading and text instead of photos." },
  { id: "own-image-and-words", title: "Your own image and words", description: "`image` draws the photos and thumbnails with your framework's image component; `labels` names the controls." },
  { id: "radius", title: "Radius", description: "`radius` on the frame and its focus ring; the design is xlarge." },
] satisfies ExampleMeta[];
