import { Field, FileInput } from "@mitena-ui/react";
import { useState } from "react";

export default function Example() {
  const [count, setCount] = useState(0);
  return (
    <Field label="Attachments" hint={count ? `${count} file${count === 1 ? "" : "s"} ready to upload` : "Up to 5 MB each"}>
      <FileInput multiple accept=".pdf,.png,.jpg,.jpeg" maxSize={5_000_000} hint="PDF, PNG or JPG up to 5 MB" onFilesChange={(files) => setCount(files.length)} />
    </Field>
  );
}
