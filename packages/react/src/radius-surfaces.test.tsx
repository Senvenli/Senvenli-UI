import * as React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { GridList, Table } from "./collection/index";
import { Carousel } from "./display/index";
import { Banner } from "./feedback/index";
import { DesignSystemProvider } from "./provider";
import { ListBox } from "./selection/index";

afterEach(cleanup);

const slot = (name: string) => document.querySelector<HTMLElement>(`[data-slot="${name}"]`)!;
const all = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-slot="${name}"]`)];

describe("radius on in-page surfaces (group B2)", () => {
  it("Banner, Table and ListBox take radius, with --ds-surface-radius for what sits inside", () => {
    render(
      <DesignSystemProvider>
        <Banner title="Saved" radius="small">All changes are saved.</Banner>
        <Table aria-label="Orders" columns={[{ key: "name", header: "Name", isRowHeader: true }]} rows={[{ id: "a", name: "Acme" }]} radius="none" />
        <ListBox label="Plan" items={[{ id: "a", label: "Basic" }]} radius="medium" />
      </DesignSystemProvider>,
    );
    expect(slot("banner").className).toContain("rounded-ds-small");
    expect(slot("table").className).toContain("rounded-none");
    expect(slot("list-box-list").className).toContain("rounded-ds-medium");
    expect(slot("list-box-list").className).toContain("[--ds-surface-radius:var(--ds-radius-medium)]");
  });

  it("follows the provider default; full stops at xlarge", () => {
    render(
      <DesignSystemProvider defaults={{ radius: "full" }}>
        <GridList layout="grid" aria-label="Photos" items={[{ id: "a", title: "Front view" }]} renderItem={(photo) => ({ title: photo.title })} />
        <GridList aria-label="People" items={[{ id: "a", name: "Ada" }]} renderItem={(person) => ({ title: person.name })} />
      </DesignSystemProvider>,
    );
    for (const tile of all("grid-list-tile")) {
      expect(tile.className).toContain("rounded-ds-xlarge");
      // Whole classes only: the drop cue's own `before:rounded-ds-full` is not the tile's corner.
      expect(tile.className.split(/\s+/)).not.toContain("rounded-ds-full");
    }
    expect(slot("list").className).toContain("rounded-ds-xlarge");
  });

  it("Carousel: the frame and its focus ring take radius together", () => {
    render(
      <DesignSystemProvider>
        <Carousel aria-label="Photos" radius="small" items={[{ id: "a", src: "/a.webp", alt: "Front" }]} />
      </DesignSystemProvider>,
    );
    expect(slot("carousel-frame").className).toContain("rounded-ds-small");
    expect(slot("carousel-focus").className).toContain("rounded-ds-small");
  });
});
