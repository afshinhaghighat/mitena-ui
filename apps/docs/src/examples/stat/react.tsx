import { Grid, Stat } from "@mitena-ui/react";

export default function Example() {
  return (
    <Grid min="10rem" gap={6}>
      <Stat label="Revenue" value="€27,160" trend={{ value: "12.4%", direction: "up", label: "compared with last week" }} />
      <Stat label="Orders" value="324" trend={{ value: "6.1%", direction: "up" }} />
      <Stat label="Return rate" value="2.1%" trend={{ value: "0.4%", direction: "down" }} />
    </Grid>
  );
}
