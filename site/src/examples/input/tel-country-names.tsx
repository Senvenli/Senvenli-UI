import { Input } from "@senvenli/react/form";

// The page's content is German while the interface stays English: the country list follows the content.
const german = new Intl.DisplayNames(["de"], { type: "region" });
const countryName = (code: string) => german.of(code);

export default function Example() {
  return (
    <Input type="tel"
      label="Phone"
      name="phone"
      defaultCountry="DE"
      suggestedCountries={["DE", "AT", "CH"]}
      labels={{ countryName }}
    />
  );
}
