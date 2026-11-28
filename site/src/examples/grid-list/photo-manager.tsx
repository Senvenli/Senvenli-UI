import { useState } from "react";
import { GridList, type GridDropTarget } from "@senvenli/react/collection";
import { Badge } from "@senvenli/react/display";
import { DropZone, ImageCropper } from "@senvenli/react/form";
import { Stack } from "@senvenli/react/layout";

const picture = (shape: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" fill="gray" fill-opacity=".2"/>${shape}</svg>`)}`;

type Photo = { id: string; title: string; src: string; progress?: number };
const START: Photo[] = [
  { id: "front", title: "Front view", src: picture('<rect x="50" y="30" width="60" height="60" rx="6" fill="gray"/>') },
  { id: "side", title: "Side view", src: picture('<rect x="65" y="25" width="30" height="70" rx="6" fill="gray"/>') },
  { id: "top", title: "From above", src: picture('<circle cx="80" cy="60" r="32" fill="gray"/>') },
];
const IMAGES = ["image/jpeg", "image/png", "image/webp"];

export default function Example() {
  const [photos, setPhotos] = useState(START);
  const [cropping, setCropping] = useState<Photo>();

  // Moves tiles before or after a target; the first photo is the cover, so "Make cover" is a move to the front.
  const move = (keys: Set<string | number>, target: GridDropTarget) =>
    setPhotos((current) => {
      const moved = current.filter((photo) => keys.has(photo.id));
      const rest = current.filter((photo) => !keys.has(photo.id));
      const at = rest.findIndex((photo) => photo.id === target.key) + (target.position === "after" ? 1 : 0);
      return [...rest.slice(0, at), ...moved, ...rest.slice(at)];
    });

  // Each file gets one object URL here (not on every render). New files join where they were dropped (the end from the drop zone) and "upload" with a progress bar.
  const add = (files: File[], target: GridDropTarget | null) => {
    const added = files.map((file) => ({ id: crypto.randomUUID(), title: file.name, src: URL.createObjectURL(file), progress: 0 }));
    setPhotos((current) => {
      const at = target ? current.findIndex((photo) => photo.id === target.key) + (target.position === "after" ? 1 : 0) : current.length;
      return [...current.slice(0, at), ...added, ...current.slice(at)];
    });
    for (const photo of added) {
      let progress = 0;
      const timer = setInterval(() => {
        progress = Math.min(1, progress + 0.2);
        setPhotos((current) => current.map((item) => (item.id === photo.id ? { ...item, progress: progress < 1 ? progress : undefined } : item)));
        if (progress >= 1) clearInterval(timer);
      }, 300);
    }
  };

  return (
    <Stack space="space-200">
      <DropZone label="Drag photos here" typesLabel="JPEG, PNG or WebP" acceptedFileTypes={IMAGES} allowsMultiple onSelect={(files) => add(files, null)} />
      <GridList
        layout="grid"
        aria-label="Photos, in display order; the first is the cover"
        items={photos}
        dragAndDrop={{ onReorder: move, onFileDrop: add, acceptedFileTypes: IMAGES }}
        renderItem={(photo) => {
          const index = photos.indexOf(photo);
          return {
            title: photo.title,
            meta: index === 0 ? "Cover photo" : `Photo ${index + 1}`,
            badge: index === 0 ? <Badge>Cover</Badge> : undefined,
            media: <img src={photo.src} alt="" />,
            progress: photo.progress,
            actions: [
              {
                id: "cover",
                label: `Make cover: ${photo.title}`,
                icon: "star",
                isDisabled: index === 0,
                onPress: () => move(new Set([photo.id]), { key: photos[0]!.id, position: "before" }),
              },
              { id: "crop", label: `Crop: ${photo.title}`, icon: "crop", isDisabled: photo.progress !== undefined, onPress: () => setCropping(photo) },
              {
                id: "remove",
                label: `Remove photo: ${photo.title}`,
                icon: "trash-2",
                tone: "danger",
                onPress: () => setPhotos((current) => current.filter((item) => item.id !== photo.id)),
              },
            ],
          };
        }}
      />
      {cropping && (
        <ImageCropper
          src={cropping.src}
          label={`Crop: ${cropping.title}`}
          aspectRatio={4 / 3}
          onCrop={(file) => {
            setPhotos((current) => current.map((item) => (item.id === cropping.id ? { ...item, src: URL.createObjectURL(file) } : item)));
            setCropping(undefined);
          }}
          onCancel={() => setCropping(undefined)}
        />
      )}
    </Stack>
  );
}
