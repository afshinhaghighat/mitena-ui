import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { buildOverrideCss, contrastRatio, CONTRAST_PAIRS, importTokens, isSupportedOverride, OVERRIDE_FORMAT_VERSION, sources, type ThemeOverride } from "@mitena-ui/tokens";
import { CONTROL_GROUPS, PRESETS as TOKEN_PRESETS, fromOverride as tokensFromOverride, type TokenMap } from "../tokens/presets.ts";
import { TokenControls } from "../tokens/TokenControls.tsx";
import { Badge, Button, Callout, Card, CardBody, CardFooter, CardHeader, CardTitle, Checkbox, Dialog, Field, Input, MitenaProvider, SegmentedControl, Select, Stack, Switch, Tabs, ThemeScope, useToast, ToastProvider } from "@mitena-ui/react";

const FONTS = ["DM Sans", "Inter", "Roboto", "Open Sans", "Lato", "Poppins", "Montserrat"];
const fontValue = (f: string) => `'${f}', system-ui, sans-serif`;

interface State {
  name: string;
  brand: string;
  accent: string;
  neutral: string;
  bodyFont: string;
  headingFont: string;
  radiusControl: number;
  radiusSurface: number;
  /** System roles and component tokens, keyed "system:control.height-md", "components:button.radius"… */
  tokens: TokenMap;
  /** Sections the editor has no controls for (semantic colors, primitives), kept from imports. */
  extra?: Pick<ThemeOverride, "light" | "dark" | "primitives">;
}

/** Token knobs for the editor: brand-wide radii live on the Brand tab, so they are left out here. */
const EDITOR_GROUPS = [
  ...CONTROL_GROUPS.map((g) => ({ ...g, controls: g.controls.filter((c) => !c.key.startsWith("shared:")) })),
  {
    title: "More components",
    description: "A few more of the 208 component tokens. The Design tokens page lists them all.",
    controls: [
      { key: "components:card.padding", label: "Card padding", kind: "px" as const, min: 8, max: 40, initial: "20px" },
      { key: "components:dialog.radius", label: "Dialog radius", kind: "px" as const, min: 0, max: 40, initial: "16px" },
      { key: "components:dialog.padding", label: "Dialog padding", kind: "px" as const, min: 12, max: 48, initial: "24px" },
      { key: "components:menu.item-height", label: "Menu item height", kind: "px" as const, min: 24, max: 48, initial: "32px" },
      { key: "components:table.row-height", label: "Table row height", kind: "px" as const, min: 28, max: 64, initial: "48px" },
      { key: "components:switch.width", label: "Switch width", kind: "px" as const, min: 28, max: 56, initial: "40px" },
      { key: "components:checkbox.radius", label: "Checkbox radius", kind: "px" as const, min: 0, max: 9, initial: "5px" },
    ],
  },
];

const PRESETS: Record<string, State> = {
  Mitena: { name: "mitena-blue", brand: "#155dfc", accent: "#f9a21f", neutral: "#6a7282", bodyFont: "DM Sans", headingFont: "Montserrat", radiusControl: 8, radiusSurface: 16, tokens: {} },
  "Ink & saffron": { name: "saffron", brand: "#3f35a8", accent: "#e8a33d", neutral: "#6f6a62", bodyFont: "DM Sans", headingFont: "Montserrat", radiusControl: 8, radiusSurface: 16, tokens: {} },
  Pomegranate: { name: "anar", brand: "#c2334d", accent: "#2f9e7a", neutral: "#5d6470", bodyFont: "Poppins", headingFont: "Montserrat", radiusControl: 4, radiusSurface: 8, tokens: {} },
  "Caspian night": { name: "caspian", brand: "#0f7c8c", accent: "#d9534f", neutral: "#56606b", bodyFont: "Inter", headingFont: "Inter", radiusControl: 12, radiusSurface: 20, tokens: { "components:button.radius": "999px", "system:control.height-md": "44px", "components:card.radius": "24px", "components:card.padding": "24px", "components:dialog.radius": "28px", "components:card.shadow": "{shadow.lg}" } },
  "Paper ledger": { name: "ledger", brand: "#2e5a3a", accent: "#b5651d", neutral: "#6b6559", bodyFont: "Lato", headingFont: "Montserrat", radiusControl: 2, radiusSurface: 4, tokens: { "components:button.radius": "0px", "system:control.height-md": "38px", "components:card.radius": "0px", "components:card.padding": "18px", "components:input.radius": "0px", "components:dialog.radius": "2px", "components:badge.radius": "2px", "components:card.shadow": "{shadow.none}" } },
};

function toOverride(s: State): ThemeOverride {
  const px = (n: number) => `${n}px`;
  const system: Record<string, string> = {};
  const components: Record<string, string> = {};
  for (const [key, value] of Object.entries(s.tokens)) {
    const [section, path] = key.split(":") as [string, string];
    if (section === "system") system[path] = value;
    else if (section === "components") components[path] = value;
  }
  return {
    ...s.extra,
    $schema: "https://afshinhaghighat.github.io/mitena-ui/theme-override.schema.json",
    mitena: OVERRIDE_FORMAT_VERSION,
    name: s.name,
    description: "Made with the Mitena UI theme editor.",
    ramps: { brand: s.brand, accent: s.accent, neutral: s.neutral },
    shared: { "radius-control": px(s.radiusControl), "radius-surface": px(s.radiusSurface), "font-body": fontValue(s.bodyFont), "font-heading": fontValue(s.headingFont) },
    ...(Object.keys(system).length ? { system } : {}),
    ...(Object.keys(components).length ? { components } : {}),
  };
}

function fromOverride(o: ThemeOverride, fallback: State): State {
  const n = (v: string | undefined, d: number) => (v ? parseFloat(v) : d);
  const font = (v: string | undefined, d: string) => FONTS.find((f) => v?.includes(f)) ?? d;
  const seed = (v: unknown, d: string) => (typeof v === "string" ? v : typeof v === "object" && v ? (v as Record<string, string>)["600"] ?? (v as Record<string, string>)["500"] ?? d : d);
  const tokens = Object.fromEntries(Object.entries(tokensFromOverride(o)).filter(([k]) => !k.startsWith("shared:") && !k.startsWith("primitives:")));
  // Legacy 0.1 files sized buttons with button.height-md; it now follows the control height.
  if (tokens["components:button.height-md"] && !tokens["system:control.height-md"]) tokens["system:control.height-md"] = tokens["components:button.height-md"]!;
  const extra: State["extra"] = {};
  if (o.light) extra.light = o.light;
  if (o.dark) extra.dark = o.dark;
  if (o.primitives) extra.primitives = o.primitives;
  return {
    name: /^[a-z0-9-]+$/.test(o.name) ? o.name : "custom",
    brand: seed(o.ramps?.brand, fallback.brand),
    accent: seed(o.ramps?.accent, fallback.accent),
    neutral: seed(o.ramps?.neutral, fallback.neutral),
    bodyFont: font(o.shared?.["font-body"], fallback.bodyFont),
    headingFont: font(o.shared?.["font-heading"], fallback.headingFont),
    radiusControl: n(o.shared?.["radius-control"], fallback.radiusControl),
    radiusSurface: n(o.shared?.["radius-surface"], fallback.radiusSurface),
    tokens,
    ...(Object.keys(extra).length ? { extra } : {}),
  };
}

function Slider({ label, value, min, max, onChange, inherit }: { label: string; value: number | null; min: number; max: number; onChange: (v: number | null) => void; inherit?: string }) {
  const id = `s-${label.replace(/\W+/g, "-").toLowerCase()}`;
  return (
    <div className="te-slider">
      <label htmlFor={id}>
        <span>{label}</span>
        <output htmlFor={id}>{value === null ? inherit : value >= 999 ? "pill" : `${value}px`}</output>
      </label>
      <div className="te-slider-row">
        <input id={id} type="range" min={min} max={max} value={value === null || value >= 999 ? (value === null ? min : max) : value} onChange={(e) => onChange(Number(e.currentTarget.value))} />
        {inherit && (
          <button type="button" className="mi-button" data-intent="ghost" data-size="sm" onClick={() => onChange(null)} disabled={value === null} aria-label={`Reset ${label} to ${inherit}`}>Reset</button>
        )}
      </div>
    </div>
  );
}

function Color({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint: string }) {
  const id = `c-${label.toLowerCase()}`;
  return (
    <div className="te-color">
      <input id={id} type="color" value={value} onChange={(e) => onChange(e.currentTarget.value)} aria-describedby={`${id}-hint`} />
      <label htmlFor={id}>
        <strong>{label}</strong>
        <span id={`${id}-hint`}>{hint}</span>
      </label>
      <code>{value}</code>
    </div>
  );
}

function Ramp({ prefix }: { prefix: string }) {
  const steps = ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"];
  return (
    <div className="te-ramp" aria-hidden="true">
      {steps.map((s) => <span key={s} style={{ background: `var(--mi-${prefix}-${s})` }} title={`${prefix}-${s}`} />)}
    </div>
  );
}

interface ContrastResult { label: string; ratio: number; min: number; theme: string }

function useContrast(name: string, css: string): ContrastResult[] {
  const [results, setResults] = useState<ContrastResult[]>([]);
  const probe = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => {
      const host = probe.current ?? document.getElementById("te-probes") as HTMLDivElement | null;
      if (!host) return;
      const out: ContrastResult[] = [];
      for (const el of Array.from(host.children) as HTMLElement[]) {
        const cs = getComputedStyle(el);
        const get = (k: string) => cs.getPropertyValue(`--mi-${k}`).trim();
        for (const pair of CONTRAST_PAIRS) {
          const fg = get(pair.foreground);
          const bg = get(pair.background);
          if (!/^#/.test(fg) || !/^#/.test(bg)) continue;
          out.push({ label: pair.label, ratio: contrastRatio(fg, bg), min: pair.min, theme: el.dataset.miTheme! });
        }
      }
      setResults(out);
    });
    return () => cancelAnimationFrame(id);
  }, [name, css]);
  return results;
}

function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function SamplePreview() {
  const [open, setOpen] = useState(false);
  return (
    <Stack gap={4}>
      <div className="te-sample-grid">
        <Card>
          <CardHeader><CardTitle>Starter plan</CardTitle><Badge tone="brand">Popular</Badge></CardHeader>
          <CardBody>
            <p className="te-price">€12<span className="mi-text-muted"> / month</span></p>
            <p className="mi-text-muted">Five projects, shared themes and Figma sync.</p>
          </CardBody>
          <CardFooter><Button onClick={() => setOpen(true)}>Choose plan</Button><Button intent="ghost">Compare</Button></CardFooter>
        </Card>
        <Card>
          <CardBody>
            <Stack gap={3}>
              <Field label="Workspace name" hint="Shown to your team"><Input defaultValue="Saffron Row" /></Field>
              <Field label="Region"><Select defaultValue="eu" options={[{ value: "eu", label: "Europe" }, { value: "us", label: "United States" }]} /></Field>
              <Switch label="Weekly digest" defaultChecked />
              <Checkbox label="Invite teammates later" />
            </Stack>
          </CardBody>
        </Card>
      </div>
      <SegmentedControl label="Range" name="te-range" defaultValue="week" options={[{ value: "day", label: "Day" }, { value: "week", label: "Week" }, { value: "month", label: "Month" }]} />
      <div className="mi-inline" data-gap="2">
        <Badge tone="success" dot>Shipped</Badge><Badge tone="warning" dot>Pending</Badge><Badge tone="danger" dot>Failed</Badge><Badge tone="accent">Beta</Badge><Badge tone="info">Info</Badge>
      </div>
      <Callout tone="info" title="Live preview">Everything here, and both demo apps, use the override CSS from the Export tab.</Callout>
      <div className="mi-inline" data-gap="2">
        <Button>Primary</Button><Button intent="secondary">Secondary</Button><Button intent="ghost">Ghost</Button><Button intent="danger">Danger</Button>
      </div>
      <Dialog open={open} onOpenChange={setOpen} title="Upgrade to Starter?" description="You can switch plans at any time." footer={<><Button intent="secondary" onClick={() => setOpen(false)}>Not now</Button><Button onClick={() => setOpen(false)}>Upgrade</Button></>}>
        <p>Your workspace keeps all its pages, themes and members.</p>
      </Dialog>
    </Stack>
  );
}

function Editor() {
  const toast = useToast();
  const [s, setS] = useState<State>(PRESETS.Mitena!);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [view, setView] = useState<"components" | "dashboard" | "storefront">("components");
  const [importText, setImportText] = useState("");
  const [importError, setImportError] = useState("");
  const set = <K extends keyof State>(k: K) => (v: State[K]) => setS((p) => ({ ...p, [k]: v }));
  const override = useMemo(() => toOverride(s), [s]);
  const css = useMemo(() => buildOverrideCss(override), [override]);
  const json = useMemo(() => JSON.stringify(override, null, 2), [override]);
  const contrast = useContrast(s.name, css + theme);
  const failures = contrast.filter((c) => c.ratio < c.min);
  const frame = useRef<HTMLIFrameElement>(null);
  const base = (document.querySelector("meta[name=docs-base]") as HTMLMetaElement | null)?.content ?? "";

  useEffect(() => {
    frame.current?.contentWindow?.postMessage({ type: "mitena:theme", css, brand: s.name, theme }, location.origin);
  }, [css, theme, s.name, view]);

  const copy = async (text: string, what: string) => {
    await navigator.clipboard.writeText(text);
    toast.show({ title: `${what} copied`, tone: "success", duration: 2500 });
  };

  const brandPanel = (
    <Stack gap={6}>
      <div className="te-presets" role="group" aria-label="Start from a preset">
        {Object.entries(PRESETS).map(([label, p]) => (
          <button key={label} type="button" className="te-preset" aria-pressed={s.name === p.name} onClick={() => setS(p)}>
            <span style={{ background: `linear-gradient(135deg, ${p.brand} 0 55%, ${p.accent} 55%)` }} aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
      <Field label="Theme name" hint="Becomes the data-mi-brand value: lowercase letters, digits and dashes.">
        <Input value={s.name} onChange={(e) => set("name")(e.currentTarget.value.toLowerCase().replace(/[^a-z0-9-]/g, "") || "custom")} />
      </Field>
      <fieldset className="te-fieldset">
        <legend>Color ramps</legend>
        <p className="mi-text-muted">Each seed generates an 11-step OKLCH ramp. Semantic roles (action, surfaces, text) pick steps from it in light and dark.</p>
        <Color label="Brand" value={s.brand} onChange={set("brand")} hint="Primary actions, links, focus" />
        <Ramp prefix="brand" />
        <Color label="Accent" value={s.accent} onChange={set("accent")} hint="Highlights and accent badges" />
        <Ramp prefix="accent" />
        <Color label="Neutral" value={s.neutral} onChange={set("neutral")} hint="Text, borders and surfaces" />
        <Ramp prefix="neutral" />
      </fieldset>
      <fieldset className="te-fieldset">
        <legend>Type and shape</legend>
        <Field label="Body font"><Select value={s.bodyFont} onChange={(e) => set("bodyFont")(e.currentTarget.value)} options={FONTS.map((f) => ({ value: f, label: f }))} /></Field>
        <Field label="Heading font"><Select value={s.headingFont} onChange={(e) => set("headingFont")(e.currentTarget.value)} options={FONTS.map((f) => ({ value: f, label: f }))} /></Field>
        <Slider label="Control radius" value={s.radiusControl} min={0} max={20} onChange={(v) => set("radiusControl")(v ?? 8)} />
        <Slider label="Surface radius" value={s.radiusSurface} min={0} max={32} onChange={(v) => set("radiusSurface")(v ?? 16)} />
      </fieldset>
    </Stack>
  );

  const tokensPanel = (
    <Stack gap={4}>
      <Callout tone="info" title="Design tokens">Density, borders and focus are system roles; the rest are component tokens that change one component only. They are exported in their own sections, so a reviewer can tell a rebrand from a density change. <a href={`${base}/design-tokens/`}>All 208 tokens</a></Callout>
      <div className="te-token-presets" role="group" aria-label="Token presets">
        {Object.entries(TOKEN_PRESETS).map(([label, p]) => (
          <button key={label} type="button" className="te-chip" title={p.description} onClick={() => setS((prev) => ({ ...prev, tokens: Object.fromEntries(Object.entries(p.tokens).filter(([k]) => !k.startsWith("shared:"))) }))}>{label}</button>
        ))}
      </div>
      <TokenControls tokens={s.tokens} onChange={(tokens) => setS((p) => ({ ...p, tokens }))} groups={EDITOR_GROUPS} />
    </Stack>
  );

  const exportPanel = (
    <Stack gap={4}>
      <p className="mi-text-muted">Load the CSS after <code>@mitena-ui/styles</code> and set <code>data-mi-brand="{s.name}"</code> on any element. Keep the JSON in your repo to edit it later, or run <code>mitena-tokens override theme.json</code> in CI.</p>
      <div className="te-export">
        <div className="mi-inline" data-justify="between"><strong>CSS</strong><span className="mi-inline" data-gap="2"><Button size="sm" intent="secondary" onClick={() => copy(css, "CSS")}>Copy</Button><Button size="sm" intent="ghost" onClick={() => download(`${s.name}.css`, css, "text/css")}>Download</Button></span></div>
        <pre tabIndex={0} aria-label="Override CSS"><code>{css}</code></pre>
      </div>
      <div className="te-export">
        <div className="mi-inline" data-justify="between"><strong>JSON (format {OVERRIDE_FORMAT_VERSION})</strong><span className="mi-inline" data-gap="2"><Button size="sm" intent="secondary" onClick={() => copy(json, "JSON")}>Copy</Button><Button size="sm" intent="ghost" onClick={() => download(`${s.name}.theme.json`, json, "application/json")}>Download</Button></span></div>
        <pre tabIndex={0} aria-label="Override JSON"><code>{json}</code></pre>
      </div>
      <Field label="Import a theme or design tokens" error={importError || undefined} hint="Paste a file exported from this editor, Figma variables (DTCG) or a Tokens Studio file.">
        <textarea className="mi-textarea" rows={3} value={importText} onChange={(e) => setImportText(e.currentTarget.value)} />
      </Field>
      <div className="mi-inline" data-gap="2">
        <Button intent="secondary" disabled={!importText.trim()} onClick={() => {
          try {
            const parsed = JSON.parse(importText) as unknown;
            if (isSupportedOverride(parsed)) {
              setS(fromOverride(parsed, s));
              toast.show({ title: `Imported “${parsed.name}”`, tone: "success" });
            } else {
              const { override, report } = importTokens(parsed, sources, { name: s.name });
              if (!report.mapped.length) throw new Error("No token in that file matches a Mitena UI token.");
              setS(fromOverride({ ...toOverride(s), ...override, shared: { ...toOverride(s).shared, ...override.shared }, ramps: { ...toOverride(s).ramps, ...override.ramps }, name: s.name }, s));
              toast.show({ title: `Imported ${report.mapped.length} design tokens`, description: report.unmapped.length ? `${report.unmapped.length} did not match a Mitena UI token.` : undefined, tone: "success" });
            }
            setImportError("");
            setImportText("");
          } catch (e) {
            setImportError(e instanceof Error ? e.message : "That is not valid JSON.");
          }
        }}>Import</Button>
        <label className="mi-button" data-intent="ghost">
          Choose files
          <input type="file" accept=".json,application/json" multiple hidden onChange={async (e) => {
            const files = [...(e.currentTarget.files ?? [])];
            if (!files.length) return;
            try {
              const read = await Promise.all(files.map(async (f) => ({ name: f.name, data: JSON.parse(await f.text()) as unknown })));
              if (read.length === 1 && isSupportedOverride(read[0]!.data)) {
                setS(fromOverride(read[0]!.data, s));
              } else {
                const { override, report } = importTokens(read, sources, { name: s.name });
                const current = toOverride(s);
                setS(fromOverride({ ...current, ...override, shared: { ...current.shared, ...override.shared }, ramps: { ...current.ramps, ...override.ramps }, name: s.name }, s));
                toast.show({ title: `Imported ${report.mapped.length} design tokens`, tone: "success" });
              }
              setImportError("");
            } catch {
              setImportError("One of those files is not valid JSON.");
            }
          }} />
        </label>
      </div>
    </Stack>
  );

  return (
    <div className="te">
      <style>{css}</style>
      <div id="te-probes" hidden>
        <div data-mi-theme="light" data-mi-brand={s.name} />
        <div data-mi-theme="dark" data-mi-brand={s.name} />
      </div>
      <aside className="te-controls" aria-label="Theme settings">
        <ThemeScope theme="light" brand={s.name} className="te-ramps-scope">
          <Tabs label="Theme settings" items={[{ value: "brand", label: "Brand", content: brandPanel }, { value: "tokens", label: "Tokens", content: tokensPanel }, { value: "export", label: "Export", content: exportPanel }]} />
        </ThemeScope>
      </aside>
      <section className="te-stage" aria-label="Preview">
        <div className="te-toolbar">
          <SegmentedControl label="Preview" name="te-view" value={view} onValueChange={(v) => setView(v as typeof view)} options={[{ value: "components", label: "Components" }, { value: "dashboard", label: "Dashboard app" }, { value: "storefront", label: "Storefront app" }]} />
          <SegmentedControl label="Color theme" name="te-theme" value={theme} onValueChange={(v) => setTheme(v as typeof theme)} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
        </div>
        <div className="te-contrast" role="status">
          {contrast.length === 0 ? null : failures.length === 0 ? (
            <Badge tone="success" dot>All {contrast.length} contrast checks pass (WCAG 2.2 AA)</Badge>
          ) : (
            <details>
              <summary><Badge tone="warning" dot>{failures.length} contrast {failures.length === 1 ? "warning" : "warnings"}</Badge></summary>
              <ul>{failures.map((f) => <li key={f.theme + f.label}><strong>{f.label}</strong> in {f.theme}: {f.ratio.toFixed(2)}:1, needs {f.min}:1</li>)}</ul>
            </details>
          )}
        </div>
        {view === "components" ? (
          <ThemeScope theme={theme} brand={s.name} root className="te-canvas">
            <SamplePreview />
          </ThemeScope>
        ) : (
          <iframe
            ref={frame}
            key={view}
            className="te-frame"
            title={view === "dashboard" ? "Dashboard reference app preview" : "Storefront reference app preview"}
            src={`${base}/apps/${view}/?theme=${theme}&brand=${s.name}`}
            onLoad={() => frame.current?.contentWindow?.postMessage({ type: "mitena:theme", css, brand: s.name, theme }, location.origin)}
          />
        )}
      </section>
    </div>
  );
}

export default function ThemeEditor(): ReactNode {
  return (
    <MitenaProvider>
      <ToastProvider>
        <Editor />
      </ToastProvider>
    </MitenaProvider>
  );
}
