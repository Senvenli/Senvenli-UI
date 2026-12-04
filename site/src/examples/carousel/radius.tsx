import { Carousel, CarouselSlide, Heading } from "@senvenli/react/display";

const SLIDES = [
  { id: "one", title: "Plan the week" },
  { id: "two", title: "Share it with the team" },
];

// `radius` on the frame; the design is xlarge.
export default function Example() {
  return (
    <div className="w-full max-w-lg">
      <Carousel aria-label="Highlights" aspectRatio="16/9" radius="small">
        {SLIDES.map((slide) => (
          <CarouselSlide key={slide.id} id={slide.id}>
            <div className="grid size-full place-items-center">
              <Heading level={3} size="heading-medium">{slide.title}</Heading>
            </div>
          </CarouselSlide>
        ))}
      </Carousel>
    </div>
  );
}
