import * as React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { GridList, type GridTileContent } from "./index";
import { droppedFiles } from "./grid-list";

afterEach(cleanup);

type Photo = { id: string; title: string };
const PHOTOS: Photo[] = [
  { id: "a", title: "Front view" },
  { id: "b", title: "Side view" },
];
const inLocale = (ui: React.ReactElement) => render(<DesignSystemProvider locale="en" navigate={vi.fn()}>{ui}</DesignSystemProvider>);
const tile = (title: string) => screen.getByRole("row", { name: new RegExp(title) });

function grid(renderItem: (photo: Photo, index: number) => GridTileContent, dragAndDrop?: React.ComponentProps<typeof GridList<Photo>>["dragAndDrop"]) {
  return inLocale(
    <GridList layout="grid" aria-label="Photos" items={PHOTOS} renderItem={(photo) => renderItem(photo, PHOTOS.indexOf(photo))} dragAndDrop={dragAndDrop} />,
  );
}

describe("GridList tiles: progress, error, badge", () => {
  it("progress shows a named bar over the media while it runs, and none once done", () => {
    grid((photo, index) => ({ title: photo.title, progress: index === 0 ? 0.42 : 1 }));
    const bars = screen.getAllByRole("progressbar");
    expect(bars).toHaveLength(1);
    expect(bars[0]!.getAttribute("aria-label")).toBe("Front view");
    expect(bars[0]!.getAttribute("aria-valuenow")).toBe("42");
    expect(tile("Front view").getAttribute("data-state")).toBe("uploading");
    expect(tile("Side view").getAttribute("data-state")).toBeNull();
  });

  it("an error replaces the meta line and is announced", () => {
    grid((photo, index) => ({ title: photo.title, meta: "1.2 MB", error: index === 1 ? "Upload failed" : undefined, progress: index === 1 ? 0.5 : undefined }));
    expect(tile("Side view").getAttribute("data-state")).toBe("error");
    expect(tile("Side view").querySelector("[data-slot='grid-list-meta']")).toBeNull();
    expect(screen.getByRole("status").textContent).toBe("Upload failed");
    // A failed upload shows no bar.
    expect(screen.queryByRole("progressbar")).toBeNull();
  });

  it("a badge sits on the media of its tile only", () => {
    grid((photo, index) => ({ title: photo.title, badge: index === 0 ? <span>Cover</span> : undefined }));
    expect(tile("Front view").querySelector("[data-slot='grid-list-badge']")?.textContent).toBe("Cover");
    expect(tile("Side view").querySelector("[data-slot='grid-list-badge']")).toBeNull();
  });
});

const fileItem = (file: File) => ({ kind: "file" as const, type: file.type, name: file.name, getFile: async () => file, getText: async () => "" });

describe("GridList dragAndDrop.onFileDrop: which files are handed over", () => {
  const png = new File(["x"], "door.png", { type: "image/png" });
  const jpg = new File(["x"], "seat.JPG", { type: "image/jpeg" });
  const pdf = new File(["x"], "terms.pdf", { type: "application/pdf" });

  it("keeps the files that match acceptedFileTypes, in drop order", async () => {
    const files = await droppedFiles([fileItem(png), fileItem(pdf), fileItem(jpg)], ["image/*"]);
    expect(files.map((file) => file.name)).toEqual(["door.png", "seat.JPG"]);
  });

  it("takes any file without acceptedFileTypes, and leaves out text and folders", async () => {
    const text = { kind: "text" as const, types: new Set(["text/plain"]), getText: async () => "a" };
    const folder = { kind: "directory" as const, name: "photos", getEntries: async function* () {} };
    const files = await droppedFiles([text, fileItem(pdf), folder]);
    expect(files.map((file) => file.name)).toEqual(["terms.pdf"]);
  });

  it("matches extensions as DropZone does", async () => {
    expect((await droppedFiles([fileItem(png), fileItem(pdf)], [".pdf"])).map((file) => file.name)).toEqual(["terms.pdf"]);
  });

  it("tiles do not drag when only files can be dropped (no reorder)", () => {
    grid((photo) => ({ title: photo.title }), { onFileDrop: vi.fn() });
    expect(document.querySelector("[data-slot='grid-list-drag']")).toBeNull();
  });

  it("tiles drag with onReorder, as before", () => {
    grid((photo) => ({ title: photo.title }), { onReorder: vi.fn() });
    expect(document.querySelectorAll("[data-slot='grid-list-drag']")).toHaveLength(2);
  });
});
