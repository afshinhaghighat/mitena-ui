import type { ReactNode } from "react";
import { CONTROL_GROUPS, type Control, type TokenMap } from "./presets.ts";

const varName = (key: string) => `--mi-${key.split(":")[1]!.replace(/\./g, "-")}`;

function ControlRow({ control, value, onChange }: { control: Control; value: string | undefined; onChange: (v: string | undefined) => void }) {
  const id = `tk-${control.key.replace(/[^a-z0-9]+/gi, "-")}`;
  const current = value ?? control.initial;
  const overridden = value !== undefined;
  let input: ReactNode;
  if (control.kind === "select" || control.kind === "weight") {
    input = (
      <select id={id} className="mi-select" value={current} onChange={(e) => onChange(e.currentTarget.value)}>
        {!control.options?.some((o) => o.value === current) && <option value={current}>{current}</option>}
        {control.options!.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    );
  } else {
    const unit = control.kind === "em" ? "em" : "px";
    const n = parseFloat(current);
    const pill = unit === "px" && n >= 999;
    input = (
      <input
        id={id}
        type="range"
        className="tk-range"
        min={control.min}
        max={pill ? control.max : control.max}
        step={control.step ?? 1}
        value={pill ? control.max : Number.isFinite(n) ? n : control.min}
        onChange={(e) => onChange(`${e.currentTarget.value}${unit}`)}
      />
    );
  }
  return (
    <div className="tk-control" data-overridden={overridden ? "" : undefined}>
      <div className="tk-control-head">
        <label htmlFor={id}>{control.label}</label>
        <output htmlFor={id}>{parseFloat(current) >= 999 ? "pill" : current.replace(/^\{(.+)\}$/, "$1")}</output>
      </div>
      {input}
      <div className="tk-control-foot">
        <code title={control.hint}>{varName(control.key)}</code>
        {overridden && (
          <button type="button" className="tk-reset" onClick={() => onChange(undefined)} aria-label={`Reset ${control.label}`}>Reset</button>
        )}
      </div>
    </div>
  );
}

export function TokenControls({ tokens, onChange, groups = CONTROL_GROUPS }: { tokens: TokenMap; onChange: (next: TokenMap) => void; groups?: typeof CONTROL_GROUPS }) {
  const set = (key: string) => (value: string | undefined) => {
    const next = { ...tokens };
    if (value === undefined) delete next[key];
    else next[key] = value;
    onChange(next);
  };
  return (
    <div className="tk-controls">
      {groups.map((g) => (
        <fieldset key={g.title} className="tk-group">
          <legend>{g.title}</legend>
          <p className="tk-group-desc">{g.description}</p>
          {g.controls.map((c) => <ControlRow key={c.key} control={c} value={tokens[c.key]} onChange={set(c.key)} />)}
        </fieldset>
      ))}
    </div>
  );
}
