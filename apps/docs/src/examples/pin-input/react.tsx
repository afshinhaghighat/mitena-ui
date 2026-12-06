import { Field, PinInput, Stack } from "@mitena-ui/react";
import { useState } from "react";

export default function Example() {
  const [status, setStatus] = useState("Enter the 6-digit code we sent to your phone.");
  return (
    <Stack gap={6}>
      <Stack gap={2}>
        <PinInput label="Verification code" name="code" separatorAfter={3} onComplete={(v) => setStatus(v === "123456" ? "Verified." : `Checking ${v}…`)} />
        <p className="mi-text-muted" style={{ margin: 0, fontSize: 13 }} aria-live="polite">{status}</p>
      </Stack>
      <Field label="Voucher code" hint="Letters and numbers">
        <PinInput label="Voucher code" length={5} type="alphanumeric" size="sm" defaultValue="MI2" />
      </Field>
      <PinInput label="Card PIN" length={4} mask />
    </Stack>
  );
}
