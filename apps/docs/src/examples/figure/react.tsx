import { Figure, Grid } from "@mitena-ui/react";

const img = "https://afshinhaghighat.github.io/mitena-ui/images";

export default function Example() {
  return (
    <Grid min="14rem" gap={6}>
      <Figure src={`${img}/fjord.svg`} alt="Blue mountains above a fjord at dusk" caption="Ratio 16/9 with a caption" ratio="16/9" width={1200} height={800} />
      <Figure src={`${img}/dunes.svg`} alt="Orange desert dunes under a low sun" caption="Overlay caption, hover to zoom" captionPlacement="overlay" ratio="4/3" zoom />
      <Figure src={`${img}/forest.svg`} alt="Layered green hills" caption="Framed" ratio="4/3" frame />
      <Figure src={`${img}/fjord.svg`} alt="" shape="circle" style={{ maxWidth: 160 }} />
    </Grid>
  );
}
