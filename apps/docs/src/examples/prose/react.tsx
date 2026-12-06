import { Prose } from "@mitena-ui/react";

export default function Example() {
  return (
    <Prose as="article">
      <h2>Designing with tokens</h2>
      <p className="lead">A theme is a set of decisions, written down once and reused everywhere.</p>
      <p>Mitena UI keeps those decisions in <strong>design tokens</strong>: colours, type, spacing and radii as CSS custom properties. Change <code>--mi-action</code> and every button, link and focus ring follows. Read more in the <a href="#theming">theming guide</a>.</p>
      <h3>Why it works</h3>
      <ul>
      <li>One source of truth for design and code</li>
      <li>Brands and dark mode are scopes, not forks</li>
      <li>Components never hard-code a colour</li>
      </ul>
      <blockquote>Good systems make the right thing the easy thing.</blockquote>
      <pre><code>{`[data-mi-brand="harbor"] {\n  --mi-action: #0f766e;\n}`}</code></pre>
      <table>
      <thead><tr><th>Token</th><th>Light</th><th>Dark</th></tr></thead>
      <tbody><tr><td>surface</td><td>#ffffff</td><td>#0b1220</td></tr><tr><td>text</td><td>#0f172a</td><td>#e2e8f0</td></tr></tbody>
      </table>
    </Prose>
  );
}
