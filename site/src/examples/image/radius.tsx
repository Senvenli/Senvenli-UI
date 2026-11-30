import { Image } from "@senvenli/react/display";
import { Grid } from "@senvenli/react/layout";

// `radius` on one picture; `<DesignSystemProvider defaults={{ radius: "full" }}>` sets it for the whole app.
export default function Example() {
  return (
    <Grid columns={5} space="space-150">
      <Image src="/avatars/01.webp" alt="A woman smiling, on a white background" ratio="1/1" radius="none" />
      <Image src="/avatars/02.webp" alt="A woman with glasses, in a white shirt" ratio="1/1" radius="small" />
      <Image src="/avatars/03.webp" alt="Marco smiling, in a blue shirt" ratio="1/1" />
      <Image src="/avatars/05.webp" alt="Sofia in a white blazer" ratio="1/1" radius="large" />
      <Image src="/avatars/07.webp" alt="Claire with long brown hair" ratio="1/1" radius="full" />
    </Grid>
  );
}
