import { Carousel, type ImageViewerImageProps } from "@senvenli/react/display";

// Flat placeholder photos drawn in the file, so the example needs no network.
const photo = (label: string, hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900"><rect width="100%" height="100%" fill="hsl(${hue} 30% 62%)"/><text x="50%" y="50%" fill="hsl(${hue} 30% 20%)" font-family="system-ui" font-size="72" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`,
  )}`;

const PHOTOS = [
  { src: photo("Front view", 210), alt: "Front view" },
  { src: photo("Side view", 150), alt: "Side view" },
  { src: photo("Detail", 30), alt: "Detail of the oak top" },
];

// Your framework's image goes here (next/image takes the same props).
function AppImage({ src, alt, sizes, className }: ImageViewerImageProps) {
  return <img src={src} alt={alt} sizes={sizes} loading="lazy" className={`absolute inset-0 size-full ${className ?? ""}`} />;
}

export default function Example() {
  return (
    <div className="max-w-xl">
      <Carousel
        aria-label="Photos of the oak desk"
        items={PHOTOS}
        image={AppImage}
        showThumbnails
        labels={{
          previous: "Previous photo",
          next: "Next photo",
          goTo: (index) => `Show photo ${index}`,
          position: (index, total) => `Photo ${index} of ${total}`,
        }}
      />
    </div>
  );
}
