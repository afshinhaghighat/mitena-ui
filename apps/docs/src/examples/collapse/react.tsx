import { Collapse } from "@mitena-ui/react";

export default function Example() {
  return (
    <div style={{ maxWidth: 560 }}>
      <p>Mitena UI ships tokens, CSS and adapters for React, Astro, Vue, Angular and plain HTML.</p>
      <Collapse label="Read more" openLabel="Read less">
        <p>Every adapter renders the same class names and data attributes, so a theme or brand you build once applies everywhere: your app, your marketing site and the emails you prototype in HTML.</p>
      </Collapse>
    </div>
  );
}
