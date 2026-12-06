import { Blockquote, Grid } from "@mitena-ui/react";

export default function Example() {
  return (
    <Grid min="18rem" gap={6}>
      <Blockquote author="Leila Ahmadi" byline="Head of Design, Northwind" avatar variant="accent">
        We replaced three internal kits with Mitena UI in a sprint. Theming per brand finally feels like configuration, not a rewrite.
      </Blockquote>
      <Blockquote author="Jonas Weber" byline="Staff Engineer" avatar variant="card">
        Same markup in React, Astro and plain HTML means our marketing site and app never drift apart.
      </Blockquote>
    </Grid>
  );
}
