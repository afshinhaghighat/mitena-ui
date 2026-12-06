import { RichTextEditor } from "@mitena-ui/integrations/react";
import { useState } from "react";

const initial = "<h2>Release 2.4</h2><p>This release brings <strong>faster search</strong> and a calmer dark theme.</p><ul><li>Search results stream in as you type</li><li>Saved filters sync across devices</li></ul><blockquote>Thanks to everyone who reported issues on the forum.</blockquote>";

export default function Example() {
  const [html, setHtml] = useState(initial);
  const words = html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return (
    <div style={{ display: "grid", gap: 8, maxWidth: 640 }}>
      <RichTextEditor label="Release notes" name="notes" defaultValue={initial} onChange={setHtml} placeholder="What changed in this release?" />
      <p className="mi-text-muted" style={{ margin: 0, fontSize: 13 }} aria-live="polite">{words} words</p>
    </div>
  );
}
