import { useMemo, useState, type ReactNode } from "react";
import { buildOverrideCss, importTokens, sources, type ImportResult, type TokenFile } from "@mitena-ui/tokens";
import { Badge, MitenaProvider, SegmentedControl, ThemeScope } from "@mitena-ui/react";
import { FIGMA_SAMPLE, TOKENS_STUDIO_SAMPLE } from "./samples.ts";
import { TokenPreview } from "./TokenPreview.tsx";

const SECTION_LABEL: Record<string, string> = {
  primitives: "Primitives",
  ramps: "Brand ramp",
  shared: "Brand roles",
  light: "Semantic · light",
  dark: "Semantic · dark",
  system: "System",
  components: "Components",
};

function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** In-browser importer: Figma variables, Tokens Studio or DTCG JSON → live preview + override. */
export default function TokenImporter(): ReactNode {
  const [files, setFiles] = useState<TokenFile[]>([{ name: "Figma · Light.tokens.json", data: FIGMA_SAMPLE }]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [name, setName] = useState("caspian");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [dragging, setDragging] = useState(false);

  const result: ImportResult | null = useMemo(() => {
    if (!files.length) return null;
    try {
      return importTokens(files, sources, { name });
    } catch {
      return null;
    }
  }, [files, name]);
  const css = useMemo(() => (result ? buildOverrideCss(result.override) : ""), [result]);
  const bySection = useMemo(() => {
    const m = new Map<string, number>();
    for (const t of result?.report.mapped ?? []) m.set(t.section, (m.get(t.section) ?? 0) + 1);
    return [...m];
  }, [result]);

  const load = (next: TokenFile[], label: string) => {
    setFiles(next);
    setError("");
    setText("");
    setName(label);
  };
  const readFiles = async (list: FileList | null) => {
    if (!list?.length) return;
    try {
      const read = await Promise.all([...list].map(async (f) => ({ name: f.name, data: JSON.parse(await f.text()) as unknown })));
      load(read, "imported");
    } catch {
      setError("One of those files is not valid JSON.");
    }
  };

  return (
    <MitenaProvider>
      <div className="tk-importer">
        <style>{css}</style>
        <div className="tk-importer-input">
          <div className="tk-importer-samples" role="group" aria-label="Samples">
            <button type="button" className="tk-chip" aria-pressed={files[0]?.data === FIGMA_SAMPLE} onClick={() => load([{ name: "Figma · Light.tokens.json", data: FIGMA_SAMPLE }], "caspian")}>Figma variables export</button>
            <button type="button" className="tk-chip" aria-pressed={files[0]?.data === TOKENS_STUDIO_SAMPLE} onClick={() => load([{ name: "tokens.json", data: TOKENS_STUDIO_SAMPLE }], "ledger")}>Tokens Studio file</button>
          </div>
          <label
            className="tk-drop"
            data-dragging={dragging ? "" : undefined}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); void readFiles(e.dataTransfer.files); }}
          >
            <input type="file" accept=".json,application/json" multiple onChange={(e) => void readFiles(e.currentTarget.files)} />
            <strong>Drop your token files here</strong>
            <span>Figma <em>Export variables</em> (one file per mode), Tokens Studio JSON or any W3C DTCG file. Nothing leaves your browser.</span>
          </label>
          <details className="tk-paste">
            <summary>Or paste JSON</summary>
            <textarea className="mi-textarea" rows={6} value={text} onChange={(e) => setText(e.currentTarget.value)} aria-label="Token JSON" placeholder='{ "button": { "radius": { "$type": "dimension", "$value": "0px" } } }' />
            <button type="button" className="mi-button" data-intent="secondary" data-size="sm" disabled={!text.trim()} onClick={() => {
              try { load([{ name: "pasted.json", data: JSON.parse(text) as unknown }], "pasted"); } catch { setError("That is not valid JSON."); }
            }}>Import</button>
          </details>
          {error && <p className="tk-error" role="alert">{error}</p>}
          {result && (
            <div className="tk-report" aria-live="polite">
              <p className="tk-report-head">
                <Badge tone="brand">{result.report.format === "dtcg" ? "W3C DTCG" : "Tokens Studio"}</Badge>
                <span><strong>{result.report.mapped.length}</strong> mapped · <strong>{result.report.unmapped.length}</strong> not matched</span>
              </p>
              <ul className="tk-report-sections">{bySection.map(([s, n]) => <li key={s}><span>{SECTION_LABEL[s] ?? s}</span><strong>{n}</strong></li>)}</ul>
              <div className="tk-report-table" tabIndex={0} role="region" aria-label="Mapped tokens">
                <table>
                  <thead><tr><th>From your file</th><th>Mitena token</th><th>Value</th></tr></thead>
                  <tbody>
                    {result.report.mapped.map((m) => (
                      <tr key={m.source + m.section}><td><code>{m.source}</code></td><td><code>{m.variable}</code></td><td><code>{m.value.length > 30 ? m.value.slice(0, 28) + "…" : m.value}</code></td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {result.report.unmapped.length > 0 && (
                <div className="tk-unmapped">
                  <p><strong>Not matched</strong> (helper tokens that only feed others are expected here):</p>
                  <ul>{result.report.unmapped.map((u) => <li key={u.source}><code>{u.source}</code>{u.suggestions.length > 0 && <> · did you mean <code>{u.suggestions[0]}</code>?</>}</li>)}</ul>
                </div>
              )}
              {result.report.warnings.length > 0 && <ul className="tk-warnings">{result.report.warnings.map((w) => <li key={w}>{w}</li>)}</ul>}
            </div>
          )}
        </div>
        <div className="tk-importer-stage">
          <div className="tk-stage-bar">
            <label className="tk-name">Brand name <input className="mi-input" value={name} onChange={(e) => setName(e.currentTarget.value.toLowerCase().replace(/[^a-z0-9-]/g, "") || "imported")} /></label>
            <SegmentedControl label="Color theme" name="tk-import-theme" value={theme} onValueChange={(v) => setTheme(v as "light" | "dark")} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
          </div>
          <ThemeScope theme={theme} brand={name} className="tk-stage">
            <TokenPreview />
          </ThemeScope>
          {result && (
            <div className="tk-downloads">
              <button type="button" className="mi-button" data-size="sm" onClick={() => download(`${name}.theme.json`, JSON.stringify(result.override, null, 2), "application/json")}>Download override JSON</button>
              <button type="button" className="mi-button" data-intent="secondary" data-size="sm" onClick={() => download(`${name}.css`, css, "text/css")}>Download CSS</button>
            </div>
          )}
        </div>
      </div>
    </MitenaProvider>
  );
}
