import type * as React from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { DesignSystemProvider } from "../provider";
import { PhoneField } from "./phone-field";

afterEach(cleanup);

const FIND = { timeout: 5_000 };
const LIST_TIMEOUT = 30_000;

function inLocale(ui: React.ReactElement, locale = "en") {
  return render(<DesignSystemProvider locale={locale} navigate={vi.fn()}>{ui}</DesignSystemProvider>);
}

const type = (input: HTMLElement, text: string) => fireEvent.change(input, { target: { value: text } });
const german = new Intl.DisplayNames(["de"], { type: "region" });
const inGerman = (code: string) => german.of(code);

async function openList(buttonName: string) {
  fireEvent.click(screen.getByRole("button", { name: buttonName }));
  return screen.findByRole("listbox", { name: "Country" }, FIND);
}

const optionNames = (listbox: HTMLElement) =>
  within(listbox)
    .queryAllByRole("option")
    .map((option) => option.querySelector("[slot='label']")?.textContent ?? option.textContent);

describe("PhoneField: labels.countryName", () => {
  it("leaves the names in the provider locale without it", () => {
    inLocale(<PhoneField label="Phone" defaultCountry="DE" />);
    expect(screen.getByRole("button", { name: "Country: Germany, +49" })).toBeTruthy();
  });

  it("names the button and the list with it, while the field's own words stay in the provider locale", async () => {
    inLocale(<PhoneField label="Phone" defaultCountry="DE" suggestedCountries={["DE", "AT", "CH"]} labels={{ countryName: inGerman }} />);
    const listbox = await openList("Country: Deutschland, +49");
    const suggested = listbox.querySelectorAll("[data-slot='phone-field-suggested'] [role='option']");
    expect([...suggested].map((option) => option.textContent)).toEqual(["DEDeutschland+49", "ATÖsterreich+43", "CHSchweiz+41"]);
    expect(within(listbox).getByText("All countries")).toBeTruthy();
    expect(screen.getByRole("searchbox", { name: "Search countries" })).toBeTruthy();
  }, LIST_TIMEOUT);

  it("searches the given names and still the English names", async () => {
    inLocale(<PhoneField label="Phone" defaultCountry="DE" labels={{ countryName: inGerman }} />);
    const listbox = await openList("Country: Deutschland, +49");
    const search = screen.getByRole("searchbox", { name: "Search countries" });
    type(search, "kroat");
    expect(optionNames(listbox)).toEqual(["Kroatien"]);
    type(search, "croatia");
    expect(optionNames(listbox)).toEqual(["Kroatien"]);
  }, LIST_TIMEOUT);

  it("sorts the list by the names it returns", async () => {
    // A made-up name moves Afghanistan from the top of the English list to the bottom.
    const countryName = (code: string) => (code === "AF" ? "Zzz Testland" : undefined);
    inLocale(<PhoneField label="Phone" defaultCountry="AF" labels={{ countryName }} />);
    const listbox = await openList("Country: Zzz Testland, +93");
    const names = optionNames(listbox);
    expect(names[0]).not.toBe("Zzz Testland");
    expect(names.at(-1)).toBe("Zzz Testland");
  }, LIST_TIMEOUT);

  it("keeps the provider locale's name where it returns undefined or nothing", () => {
    const countryName = (code: string) => (code === "MK" ? "North Macedonia (test)" : code === "DE" ? "" : undefined);
    const { unmount } = inLocale(<PhoneField label="Phone" defaultCountry="MK" labels={{ countryName }} />);
    expect(screen.getByRole("button", { name: "Country: North Macedonia (test), +389" })).toBeTruthy();
    unmount();
    inLocale(<PhoneField label="Phone" defaultCountry="DE" labels={{ countryName }} />);
    expect(screen.getByRole("button", { name: "Country: Germany, +49" })).toBeTruthy();
  });
});
