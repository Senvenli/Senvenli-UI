import { act, cleanup, createEvent, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { Carousel, CarouselSlide, type ImageViewerImageProps } from "./index";

/** The app's own image component and words, as ImageViewer takes them. */

afterEach(cleanup);
const PHOTOS = [
  { src: "/front.jpg", alt: "Front view" },
  { src: "/side.jpg", alt: "Side view" },
  { src: "/detail.jpg", alt: "Detail" },
];
const show = (ui: React.ReactElement) => render(<DesignSystemProvider>{ui}</DesignSystemProvider>);
const slot = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot='${name}']`)];

function recorder() {
  const calls: ImageViewerImageProps[] = [];
  const AppImage = (props: ImageViewerImageProps) => {
    calls.push(props);
    return <img data-app-image src={`/cdn${props.src}`} alt={props.alt} className={props.className} />;
  };
  return { calls, AppImage };
}

describe("Carousel image", () => {
  it("draws every photo and thumbnail with the app's component", () => {
    const { calls, AppImage } = recorder();
    show(<Carousel aria-label="Photos" items={PHOTOS} image={AppImage} showThumbnails />);
    const slides = slot("carousel-slide").map((slide) => slide.querySelector("img")!);
    expect(slides.map((img) => img.getAttribute("src"))).toEqual(["/cdn/front.jpg", "/cdn/side.jpg", "/cdn/detail.jpg"]);
    expect(slides.map((img) => img.alt)).toEqual(["Front view", "Side view", "Detail"]);
    expect(slot("carousel-thumbnail").map((thumb) => thumb.querySelector("img")!.getAttribute("src"))).toEqual(["/cdn/front.jpg", "/cdn/side.jpg", "/cdn/detail.jpg"]);
    expect(document.querySelectorAll("img:not([data-app-image])")).toHaveLength(0);
    expect(calls.every((props) => props.fill && props.className === "object-cover")).toBe(true);
    expect(new Set(calls.map((props) => props.sizes))).toEqual(new Set(["100vw", "72px"]));
  });

  it("a filled photo stays in its own slide: its box is positioned", () => {
    const { AppImage } = recorder();
    show(<Carousel aria-label="Photos" items={PHOTOS} image={AppImage} />);
    for (const slide of slot("carousel-slide")) expect(slide.querySelector("img")!.parentElement!.className.split(" ")).toContain("relative");
  });

  it("dragging a photo starts no file drag, as on the plain one", () => {
    const { AppImage } = recorder();
    show(<Carousel aria-label="Photos" items={PHOTOS} image={AppImage} />);
    const img = slot("carousel-slide")[0]!.querySelector("img")!;
    const drag = createEvent.dragStart(img);
    fireEvent(img, drag);
    expect(drag.defaultPrevented).toBe(true);
  });

  it("the thumbnails of CarouselSlides too; the slides are the app's own", () => {
    const { AppImage } = recorder();
    show(
      <Carousel aria-label="Cards" image={AppImage} showThumbnails>
        <CarouselSlide label="One" thumbnail="/one.jpg"><p>One</p></CarouselSlide>
        <CarouselSlide label="Two" thumbnail="/two.jpg"><p>Two</p></CarouselSlide>
      </Carousel>,
    );
    expect(slot("carousel-thumbnail").map((thumb) => thumb.querySelector("img")!.getAttribute("src"))).toEqual(["/cdn/one.jpg", "/cdn/two.jpg"]);
    expect(slot("carousel-slide").map((slide) => slide.innerHTML)).toEqual(["<p>One</p>", "<p>Two</p>"]);
  });

  it("without `image`: the plain img, as before", () => {
    show(<Carousel aria-label="Photos" items={PHOTOS} showThumbnails />);
    expect(slot("carousel-slide")[0]!.innerHTML).toBe('<img alt="Front view" draggable="false" class="size-full object-cover" src="/front.jpg">');
    expect(slot("carousel-thumbnail")[0]!.innerHTML).toContain('<img alt="" draggable="false" class="size-full object-cover" src="/front.jpg">');
  });
});

describe("Carousel labels", () => {
  const labels = {
    previous: "Previous photo",
    next: "Next photo",
    goTo: vi.fn((index: number, total: number) => `Show photo ${index} of ${total}`),
    position: (index: number, total: number) => `Photo ${index} of ${total}`,
  };

  it("names the arrows, the dots, the slides and the announcement; positions count from 1", () => {
    show(<Carousel aria-label="Photos" items={PHOTOS} labels={labels} />);
    expect(screen.getByRole("button", { name: "Previous photo" })).toBeTruthy();
    expect(slot("carousel-dot").map((dot) => dot.getAttribute("aria-label"))).toEqual(["Show photo 1 of 3", "Show photo 2 of 3", "Show photo 3 of 3"]);
    expect(slot("carousel-slide").map((slide) => slide.getAttribute("aria-label"))).toEqual(["Photo 1 of 3", "Photo 2 of 3", "Photo 3 of 3"]);
    act(() => screen.getByRole("button", { name: "Next photo" }).click());
    expect(screen.getByRole("status").textContent).toBe("Photo 2 of 3");
  });

  it("a word left out keeps the library's", () => {
    show(<Carousel aria-label="Photos" items={PHOTOS} labels={{ next: "Next photo" }} />);
    expect(screen.getByRole("button", { name: "Next photo" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Previous image" })).toBeTruthy();
    expect(slot("carousel-slide")[0]!.getAttribute("aria-label")).toBe("Image 1 of 3");
  });

  it("a thumbnail keeps its photo's own name", () => {
    show(<Carousel aria-label="Photos" items={PHOTOS} labels={labels} showThumbnails />);
    expect(slot("carousel-thumbnail").map((thumb) => thumb.getAttribute("aria-label"))).toEqual(["Front view", "Side view", "Detail"]);
  });
});
