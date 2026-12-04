import { GridList } from "@senvenli/react/collection";

// A stand-in picture as an inline SVG data URI, so the example loads nothing from the network.
const picture = (shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" fill="gray" fill-opacity=".2"/>${shape}</svg>`)}`;

const PHOTOS = [
  { id: "front", title: "Front view", src: picture('<rect x="50" y="30" width="60" height="60" rx="6" fill="gray"/>') },
  { id: "top", title: "From above", src: picture('<circle cx="80" cy="60" r="32" fill="gray"/>') },
  { id: "detail", title: "Detail", src: picture('<path d="M40 90 80 30l40 60z" fill="gray"/>') },
];

// `radius` on every tile; `full` stops at the largest surface corner.
export default function Example() {
  return (
    <GridList
      layout="grid"
      aria-label="Photos"
      radius="full"
      items={PHOTOS}
      renderItem={(photo) => ({ title: photo.title, media: <img src={photo.src} alt="" /> })}
    />
  );
}
