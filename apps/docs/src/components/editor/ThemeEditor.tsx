import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { buildOverrideCss, contrastRatio, CONTRAST_PAIRS, OVERRIDE_FORMAT_VERSION, type ThemeOverride } from "@motifspan/tokens";
import { Badge, Button, Callout, Card, CardBody, CardFooter, CardHeader, CardTitle, Checkbox, Dialog, Field, Input, MotifspanProvider, SegmentedControl, Select, Stack, Switch, Tabs, ThemeScope, useToast, ToastProvider } from "@motifspan/react";

const FONTS = ["DM Sans", "Inter", "Roboto", "Open Sans", "Lato", "Poppins", "Montserrat", "Playfair Display"];
const serif = (f: string) => (f === "Playfair Display" ? "Georgia, serif" : "system-ui, sans-serif");
const fontValue = (f: string) => `'${f}', ${serif(f)}`;

interface State {
  name: string;
  brand: string;
  accent: string;
  neutral: string;
  bodyFont: string;
  headingFont: string;
  radiusControl: number;
  radiusSurface: number;
  buttonRadius: number | null;
  buttonHeight: number;
  cardRadius: number | null;
  cardPadding: number;
  inputRadius: number | null;
  dialogRadius: number | null;
  badgeRadius: number | null;
}

const PRESETS: Record<string, State> = {
  Motif: { name: "motif-blue", brand: "#155dfc", accent: "#f9a21f", neutral: "#6a7282", bodyFont: "DM Sans", headingFont: "Playfair Display", radiusControl: 8, radiusSurface: 16, buttonRadius: null, buttonHeight: 40, cardRadius: null, cardPadding: 20, inputRadius: null, dialogRadius: null, badgeRadius: null },
  "Ink & saffron": { name: "saffron", brand: "#3f35a8", accent: "#e8a33d", neutral: "#6f6a62", bodyFont: "DM Sans", headingFont: "Playfair Display", radiusControl: 8, radiusSurface: 16, buttonRadius: null, buttonHeight: 40, cardRadius: null, cardPadding: 20, inputRadius: null, dialogRadius: null, badgeRadius: null },
  Pomegranate: { name: "anar", brand: "#c2334d", accent: "#2f9e7a", neutral: "#5d6470", bodyFont: "Poppins", headingFont: "Montserrat", radiusControl: 4, radiusSurface: 8, buttonRadius: null, buttonHeight: 40, cardRadius: null, cardPadding: 20, inputRadius: null, dialogRadius: null, badgeRadius: null },
  "Caspian night": { name: "caspian", brand: "#0f7c8c", accent: "#d9534f", neutral: "#56606b", bodyFont: "Inter", headingFont: "Inter", radiusControl: 12, radiusSurface: 20, buttonRadius: 999, buttonHeight: 44, cardRadius: 24, cardPadding: 24, inputRadius: null, dialogRadius: 28, badgeRadius: null },
  "Paper ledger": { name: "ledger", brand: "#2e5a3a", accent: "#b5651d", neutral: "#6b6559", bodyFont: "Lato", headingFont: "Playfair Display", radiusControl: 2, radiusSurface: 4, buttonRadius: 0, buttonHeight: 38, cardRadius: 0, cardPadding: 18, inputRadius: 0, dialogRadius: 2, badgeRadius: 2 },
};

function toOverride(s: State): ThemeOverride {
  const px = (n: number) => `${n}px`;
  const components: Record<string, string> = { "button.height-md": px(s.buttonHeight), "card.padding": px(s.cardPadding) };
  if (s.buttonRadius !== null) components["button.radius"] = px(s.buttonRadius);
  if (s.cardRadius !== null) components["card.radius"] = px(s.cardRadius);
  if (s.inputRadius !== null) components["input.radius"] = px(s.inputRadius);
  if (s.dialogRadius !== null) components["dialog.radius"] = px(s.dialogRadius);
  if (s.badgeRadius !== null) components["badge.radius"] = px(s.badgeRadius);
  return {
    $schema: "https://afshinhaghighat.github.io/motifspan-ui/theme-override.schema.json",
    motifspan: OVERRIDE_FORMAT_VERSION,
    name: s.name,
    description: "Made with the Motifspan theme editor.",
    ramps: { brand: s.brand, accent: s.accent, neutral: s.neutral },
    shared: { "radius-control": px(s.radiusControl), "radius-surface": px(s.radiusSurface), "font-body": fontValue(s.bodyFont), "font-heading": fontValue(s.headingFont) },
    components,
  };
}

function fromOverride(o: ThemeOverride, fallback: State): State {
  const n = (v: string | undefined, d: number) => (v ? parseFloat(v) : d);
  const nn = (v: string | undefined) => (v ? parseFloat(v) : null);
  const font = (v: string | undefined, d: string) => FONTS.find((f) => v?.includes(f)) ?? d;
  const seed = (v: unknown, d: string) => (typeof v === "string" ? v : typeof v === "object" && v ? (v as Record<string, string>)["500"] ?? d : d);
  const c = o.components ?? {};
  return {
    name: /^[a-z0-9-]+$/.test(o.name) ? o.name : "custom",
    brand: seed(o.ramps?.brand, fallback.brand),
    accent: seed(o.ramps?.accent, fallback.accent),
    neutral: seed(o.ramps?.neutral, fallback.neutral),
    bodyFont: font(o.shared?.["font-body"], fallback.bodyFont),
    headingFont: font(o.shared?.["font-heading"], fallback.headingFont),
    radiusControl: n(o.shared?.["radius-control"], fallback.radiusControl),
    radiusSurface: n(o.shared?.["radius-surface"], fallback.radiusSurface),
    buttonRadius: nn(c["button.radius"]),
    buttonHeight: n(c["button.height-md"], 40),
    cardRadius: nn(c["card.radius"]),
    cardPadding: n(c["card.padding"], 20),
    inputRadius: nn(c["input.radius"]),
    dialogRadius: nn(c["dialog.radius"]),
    badgeRadius: nn(c["badge.radius"]),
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
          <button type="button" className="ms-button" data-intent="ghost" data-size="sm" onClick={() => onChange(null)} disabled={value === null} aria-label={`Reset ${label} to ${inherit}`}>Reset</button>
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
      {steps.map((s) => <span key={s} style={{ background: `var(--ms-${prefix}-${s})` }} title={`${prefix}-${s}`} />)}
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
        const get = (k: string) => cs.getPropertyValue(`--ms-${k}`).trim();
        for (const pair of CONTRAST_PAIRS) {
          const fg = get(pair.foreground);
          const bg = get(pair.background);
          if (!/^#/.test(fg) || !/^#/.test(bg)) continue;
          out.push({ label: pair.label, ratio: contrastRatio(fg, bg), min: pair.min, theme: el.dataset.msTheme! });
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
            <p className="te-price">€12<span className="ms-text-muted"> / month</span></p>
            <p className="ms-text-muted">Five projects, shared themes and Figma sync.</p>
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
      <div className="ms-inline" data-gap="2">
        <Badge tone="success" dot>Shipped</Badge><Badge tone="warning" dot>Pending</Badge><Badge tone="danger" dot>Failed</Badge><Badge tone="accent">Beta</Badge><Badge tone="info">Info</Badge>
      </div>
      <Callout tone="info" title="Live preview">Everything here, and both demo apps, use the override CSS from the Export tab.</Callout>
      <div className="ms-inline" data-gap="2">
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
  const [s, setS] = useState<State>(PRESETS.Motif!);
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
    frame.current?.contentWindow?.postMessage({ type: "motifspan:theme", css, brand: s.name, theme }, location.origin);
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
      <Field label="Theme name" hint="Becomes the data-ms-brand value: lowercase letters, digits and dashes.">
        <Input value={s.name} onChange={(e) => set("name")(e.currentTarget.value.toLowerCase().replace(/[^a-z0-9-]/g, "") || "custom")} />
      </Field>
      <fieldset className="te-fieldset">
        <legend>Color ramps</legend>
        <p className="ms-text-muted">Each seed generates an 11-step OKLCH ramp. Semantic roles (action, surfaces, text) pick steps from it in light and dark.</p>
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

  const componentPanel = (
    <Stack gap={4}>
      <Callout tone="neutral" title="Component overrides">These change one component only. They are exported separately from brand-wide roles, so a reviewer can tell a rebrand from a single-component tweak.</Callout>
      <Slider label="Button radius" value={s.buttonRadius} min={0} max={28} onChange={set("buttonRadius")} inherit="control radius" />
      <Slider label="Button height" value={s.buttonHeight} min={32} max={56} onChange={(v) => set("buttonHeight")(v ?? 40)} />
      <Slider label="Input radius" value={s.inputRadius} min={0} max={24} onChange={set("inputRadius")} inherit="control radius" />
      <Slider label="Card radius" value={s.cardRadius} min={0} max={40} onChange={set("cardRadius")} inherit="surface radius" />
      <Slider label="Card padding" value={s.cardPadding} min={8} max={40} onChange={(v) => set("cardPadding")(v ?? 20)} />
      <Slider label="Dialog radius" value={s.dialogRadius} min={0} max={40} onChange={set("dialogRadius")} inherit="surface radius" />
      <Slider label="Badge radius" value={s.badgeRadius} min={0} max={20} onChange={set("badgeRadius")} inherit="pill" />
    </Stack>
  );

  const exportPanel = (
    <Stack gap={4}>
      <p className="ms-text-muted">Load the CSS after <code>@motifspan/styles</code> and set <code>data-ms-brand="{s.name}"</code> on any element. Keep the JSON in your repo to edit it later, or run <code>motifspan-tokens override theme.json</code> in CI.</p>
      <div className="te-export">
        <div className="ms-inline" data-justify="between"><strong>CSS</strong><span className="ms-inline" data-gap="2"><Button size="sm" intent="secondary" onClick={() => copy(css, "CSS")}>Copy</Button><Button size="sm" intent="ghost" onClick={() => download(`${s.name}.css`, css, "text/css")}>Download</Button></span></div>
        <pre tabIndex={0} aria-label="Override CSS"><code>{css}</code></pre>
      </div>
      <div className="te-export">
        <div className="ms-inline" data-justify="between"><strong>JSON (format {OVERRIDE_FORMAT_VERSION})</strong><span className="ms-inline" data-gap="2"><Button size="sm" intent="secondary" onClick={() => copy(json, "JSON")}>Copy</Button><Button size="sm" intent="ghost" onClick={() => download(`${s.name}.theme.json`, json, "application/json")}>Download</Button></span></div>
        <pre tabIndex={0} aria-label="Override JSON"><code>{json}</code></pre>
      </div>
      <Field label="Import a theme JSON" error={importError || undefined} hint="Paste a file exported from this editor.">
        <textarea className="ms-textarea" rows={3} value={importText} onChange={(e) => setImportText(e.currentTarget.value)} />
      </Field>
      <div>
        <Button intent="secondary" disabled={!importText.trim()} onClick={() => {
          try {
            const parsed = JSON.parse(importText) as ThemeOverride;
            if (parsed.motifspan !== OVERRIDE_FORMAT_VERSION) throw new Error(`Expected "motifspan": "${OVERRIDE_FORMAT_VERSION}".`);
            setS(fromOverride(parsed, s));
            setImportError("");
            setImportText("");
            toast.show({ title: `Imported “${parsed.name}”`, tone: "success" });
          } catch (e) {
            setImportError(e instanceof Error ? e.message : "That is not valid JSON.");
          }
        }}>Import</Button>
      </div>
    </Stack>
  );

  return (
    <div className="te">
      <style>{css}</style>
      <div id="te-probes" hidden>
        <div data-ms-theme="light" data-ms-brand={s.name} />
        <div data-ms-theme="dark" data-ms-brand={s.name} />
      </div>
      <aside className="te-controls" aria-label="Theme settings">
        <ThemeScope theme="light" brand={s.name} className="te-ramps-scope">
          <Tabs label="Theme settings" items={[{ value: "brand", label: "Brand", content: brandPanel }, { value: "components", label: "Components", content: componentPanel }, { value: "export", label: "Export", content: exportPanel }]} />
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
            onLoad={() => frame.current?.contentWindow?.postMessage({ type: "motifspan:theme", css, brand: s.name, theme }, location.origin)}
          />
        )}
      </section>
    </div>
  );
}

export default function ThemeEditor(): ReactNode {
  return (
    <MotifspanProvider>
      <ToastProvider>
        <Editor />
      </ToastProvider>
    </MotifspanProvider>
  );
}
