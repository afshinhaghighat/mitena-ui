import { useState } from "react";
import { Button, Dialog } from "@mitena-ui/react";

export default function Island() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Open island dialog</Button>
      <Dialog open={open} onOpenChange={setOpen} title="From React">Hydrated inside Astro.</Dialog>
    </>
  );
}
