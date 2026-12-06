import { Field, Stack, StrongPassword } from "@mitena-ui/react";
import { useState } from "react";

export default function Example() {
  const [level, setLevel] = useState("empty");
  return (
    <Stack gap={6} style={{ maxWidth: 380 }}>
      <Field label="New password" hint="Use a phrase you will remember.">
        <StrongPassword rules={["min:12", "upper", "lower", "number", "symbol"]} defaultValue="Fjord" onStrengthChange={(s) => setLevel(s.level)} />
      </Field>
      <p className="mi-text-muted" style={{ margin: 0, fontSize: 13 }}>onStrengthChange: <code>{level}</code></p>
      <Field label="Password (rules on focus)">
        <StrongPassword layout="popover" rules={["min:8", "number"]} />
      </Field>
    </Stack>
  );
}
