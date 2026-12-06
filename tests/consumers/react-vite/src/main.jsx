import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import "@mitena-ui/styles";
import { Button, Dialog, MitenaProvider, Tabs, ThemeScope } from "@mitena-ui/react";

function App() {
  const [open, setOpen] = useState(false);
  return (
    <ThemeScope root theme="auto">
      <Button onClick={() => setOpen(true)}>Open</Button>
      <Dialog open={open} onOpenChange={setOpen} title="Hello">Installed from tarballs.</Dialog>
      <Tabs label="Sections" items={[{ value: "a", label: "A", content: "First" }, { value: "b", label: "B", content: "Second" }]} />
    </ThemeScope>
  );
}

createRoot(document.getElementById("root")).render(<StrictMode><MitenaProvider><App /></MitenaProvider></StrictMode>);
