import { useMemo, useState, type ReactNode } from "react";
import { buildOverrideCss } from "@mitena-ui/tokens";
import { MitenaProvider, SegmentedControl, ThemeScope } from "@mitena-ui/react";
import { PRESETS, toOverride, type TokenMap } from "./presets.ts";
import { TokenControls } from "./TokenControls.tsx";
import { TokenPreview } from "./TokenPreview.tsx";

const NAME = "playground";

/** Live token playground for the Design tokens page. */
export default function TokenPlayground(): ReactNode {
  const [preset, setPreset] = useState("Brutalist");
  const [tokens, setTokens] = useState<TokenMap>(PRESETS.Brutalist!.tokens);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [tab, setTab] = useState<"json" | "css">("json");
  const override = useMemo(() => toOverride(NAME, tokens, { description: `Token playground · ${preset}` }), [tokens, preset]);
  const css = useMemo(() => buildOverrideCss(override), [override]);
  const json = useMemo(() => JSON.stringify(override, null, 2), [override]);
  const count = Object.keys(tokens).length;

  return (
    <MitenaProvider>
      <div className="tk-playground">
        <style>{css}</style>
        <div className="tk-presets" role="group" aria-label="Presets">
          {Object.entries(PRESETS).map(([label, p]) => (
            <button key={label} type="button" className="tk-preset" aria-pressed={preset === label} onClick={() => { setPreset(label); setTokens(p.tokens); }}>
              <strong>{label}</strong>
              <span>{p.description}</span>
            </button>
          ))}
        </div>
        <div className="tk-playground-grid">
          <aside className="tk-playground-controls" aria-label="Tokens">
            <TokenControls tokens={tokens} onChange={(t) => { setTokens(t); setPreset("Custom"); }} />
          </aside>
          <div className="tk-playground-stage">
            <div className="tk-stage-bar">
              <span className="tk-stage-count"><strong>{count}</strong> {count === 1 ? "token" : "tokens"} overridden</span>
              <SegmentedControl label="Color theme" name="tk-theme" value={theme} onValueChange={(v) => setTheme(v as "light" | "dark")} options={[{ value: "light", label: "Light" }, { value: "dark", label: "Dark" }]} />
            </div>
            <ThemeScope theme={theme} brand={NAME} className="tk-stage">
              <TokenPreview />
            </ThemeScope>
            <div className="tk-output">
              <div className="tk-output-tabs" role="tablist" aria-label="Output format">
                <button type="button" role="tab" aria-selected={tab === "json"} onClick={() => setTab("json")}>Override JSON</button>
                <button type="button" role="tab" aria-selected={tab === "css"} onClick={() => setTab("css")}>CSS</button>
                <button type="button" className="tk-copy" onClick={() => navigator.clipboard?.writeText(tab === "json" ? json : css)}>Copy</button>
              </div>
              <pre tabIndex={0} aria-label={tab === "json" ? "Override JSON" : "Override CSS"}><code>{tab === "json" ? json : css}</code></pre>
            </div>
          </div>
        </div>
      </div>
    </MitenaProvider>
  );
}
