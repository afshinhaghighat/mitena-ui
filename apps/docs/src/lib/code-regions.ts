import type { ShikiTransformer } from "shiki";

/**
 * Example files often mix languages: Astro frontmatter above a template, a
 * Vue <script> next to its <template>, an Angular class with an inline
 * template, JSX returned from a function. This finds those regions line by
 * line so the code view can tint each one and label where it starts.
 */
export type Region = "script" | "markup" | "style";
/** "plain" marks every line of a single-language file: no tint, no label. */
export interface RegionLine { region: Region | "plain"; label?: string }

const LABELS: Record<string, Record<Region, string>> = {
  astro: { script: "Frontmatter · TS", markup: "Template", style: "Style" },
  vue: { script: "Script · TS", markup: "Template", style: "Style" },
  html: { script: "Script", markup: "Markup", style: "Style" },
  ts: { script: "Component · TS", markup: "Template", style: "Style" },
  tsx: { script: "TypeScript", markup: "JSX", style: "Style" },
};

export function findRegions(code: string, language: string): RegionLine[] {
  const lang = language === "angular-ts" ? "ts" : language;
  const lines = code.split("\n");
  const out: Region[] = [];
  let current: Region = lang === "ts" || lang === "tsx" ? "script" : "markup";
  let frontmatter = lang === "astro" && lines[0]?.trim() === "---";
  let jsxIndent: number | null = null;

  lines.forEach((line, i) => {
    const t = line.trim();
    if (lang === "astro" && frontmatter) {
      out.push("script");
      if (i > 0 && t === "---") {
        frontmatter = false;
        current = "markup";
      }
      return;
    }
    if (lang === "ts") {
      // Angular: `template: \`` opens the inline template, a line starting with the backtick closes it.
      if (current === "script" && /template:\s*`/.test(line)) {
        out.push("script");
        current = "markup";
        return;
      }
      if (current === "markup" && /^\s*`/.test(line)) {
        current = "script";
        out.push("script");
        return;
      }
      out.push(current);
      return;
    }
    if (lang === "tsx") {
      if (jsxIndent === null && /return \($/.test(t)) {
        out.push("script");
        jsxIndent = line.length - line.trimStart().length;
        return;
      }
      if (jsxIndent !== null) {
        if (/^\);?$/.test(t) && line.length - line.trimStart().length === jsxIndent) {
          jsxIndent = null;
          out.push("script");
          return;
        }
        out.push("markup");
        return;
      }
      out.push("script");
      return;
    }
    // astro (after frontmatter), vue and html: <script> and <style> blocks.
    const opensScript = /^<script\b/.test(t);
    const opensStyle = /^<style\b/.test(t);
    if (opensScript || opensStyle) current = opensScript ? "script" : "style";
    out.push(current);
    if ((current === "script" && /<\/script>\s*$/.test(t)) || (current === "style" && /<\/style>\s*$/.test(t))) current = "markup";
    if (lang === "vue" && /^<template\b/.test(t)) out[out.length - 1] = "markup";
  });

  const labels = LABELS[lang] ?? LABELS.html!;
  const kinds = new Set(out);
  // A single-language file needs no labels or tints.
  if (kinds.size < 2) return out.map(() => ({ region: "plain" as const }));
  return out.map((region, i) => ({ region, label: i === 0 || out[i - 1] !== region ? labels[region] : undefined }));
}

/** Shiki transformer that stamps each line with its region and, on the first line of a region, a label. */
export function regionTransformer(code: string, lang: string): ShikiTransformer {
  const regions = findRegions(code, lang);
  return {
    name: "motifspan:regions",
    line(node, line) {
      const r = regions[line - 1];
      if (!r) return;
      node.properties["data-region"] = r.region;
      if (r.label) node.properties["data-region-label"] = r.label;
    },
  };
}
