import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { flattenResolved, generateCodeConnect, registry, resolveFigma, satisfies, validateRegistry, type FigmaFixture, type Registry } from "../src/index.ts";

const fixture = (name: string) => JSON.parse(readFileSync(join(import.meta.dirname, "..", "fixtures", `${name}.figma.json`), "utf8")) as FigmaFixture;
const codes = (r: Registry, upstream?: Registry) => validateRegistry(r, upstream ? { upstream } : {}).map((d) => d.code);

const extension: Registry = {
  name: "@acme/motifspan-extension",
  version: "1.0.0",
  extends: { registry: "@motifspan/registry", range: "^0.1.0" },
  components: [
    {
      id: "acme/order-summary",
      name: "Order Summary",
      status: "experimental",
      category: "Commerce",
      description: "Order summary card.",
      figma: { component: "Order Summary", properties: { State: { type: "variant", prop: "state", values: { Ready: "ready", Loading: "loading", Error: "error" } } } },
      adapters: { react: { status: "supported", package: "@acme/motifspan-extension", export: "OrderSummary", example: "examples/order-summary/react.tsx" }, vue: { status: "unavailable" } },
      dependencies: ["motifspan/card", "motifspan/badge", "motifspan/button", "motifspan/skeleton"],
      states: ["ready", "loading", "error"],
      since: "1.0.0",
    },
  ],
};

describe("semver", () => {
  it("handles caret, tilde, comparators and unions", () => {
    expect(satisfies("0.1.5", "^0.1.0")).toBe(true);
    expect(satisfies("0.2.0", "^0.1.0")).toBe(false);
    expect(satisfies("1.4.0", "^1.2.0")).toBe(true);
    expect(satisfies("1.3.9", "~1.3.0")).toBe(true);
    expect(satisfies("1.4.0", "~1.3.0")).toBe(false);
    expect(satisfies("0.2.1", ">=0.1.0 <0.3.0")).toBe(true);
    expect(satisfies("2.0.0", "^1.0.0 || ^2.0.0")).toBe(true);
    expect(satisfies("0.1.0", "0.x")).toBe(true);
  });
});

describe("validateRegistry", () => {
  it("accepts the upstream registry and a valid extension", () => {
    expect(validateRegistry(registry)).toEqual([]);
    expect(validateRegistry(extension, { upstream: registry })).toEqual([]);
  });

  it("reports duplicate, upstream-scoped and malformed IDs", () => {
    const r = structuredClone(extension);
    r.components.push(structuredClone(r.components[0]!), { ...structuredClone(r.components[0]!), id: "motifspan/button", figma: undefined }, { ...structuredClone(r.components[0]!), id: "Bad ID", figma: undefined });
    const c = codes(r, registry);
    expect(c.filter((x) => x === "MSR001").length).toBe(2);
    expect(c).toContain("MSR008");
    expect(c).toContain("MSR007");
    expect(c).toContain("MSR010");
  });

  it("reports missing dependencies, bad adapters and incompatible versions", () => {
    const r = structuredClone(extension);
    r.extends!.range = "^0.3.0";
    r.components[0]!.dependencies!.push("motifspan/rating");
    (r.components[0]!.adapters as Record<string, unknown>).svelte = { status: "supported" };
    r.components[0]!.adapters.react = { status: "supported" };
    const diagnostics = validateRegistry(r, { upstream: registry });
    const byCode = (code: string) => diagnostics.filter((d) => d.code === code);
    expect(byCode("MSR004")[0]!.message).toContain("0.1.0 is installed");
    expect(byCode("MSR002")[0]!.message).toContain("motifspan/rating");
    expect(byCode("MSR005").length).toBe(2);
    for (const d of diagnostics) expect(d.hint, d.code).toBeTruthy();
  });

  it("checks Figma variant values against the core contracts", () => {
    const r = structuredClone(registry);
    const button = r.components.find((c) => c.id === "motifspan/button")!;
    button.figma!.properties!.Intent!.values!.Tertiary = "tertiary";
    delete button.figma!.properties!.Size!.values!.Large;
    const diagnostics = validateRegistry(r);
    expect(diagnostics.find((d) => d.code === "MSR003")?.message).toContain('intent="tertiary"');
    expect(diagnostics.find((d) => d.code === "MSR012")?.message).toContain("lg");
  });

  it("checks example files when given a file system", () => {
    const diagnostics = validateRegistry(extension, { upstream: registry, fileExists: () => false });
    expect(diagnostics.some((d) => d.code === "MSR006" && d.level === "error")).toBe(true);
  });
});

describe("resolveFigma", () => {
  it("resolves upstream instances in the fork component to public React exports", () => {
    const report = resolveFigma(fixture("order-summary.ready"), { framework: "react", registries: [registry] });
    expect(report.diagnostics).toEqual([]);
    const all = flattenResolved(report.resolved);
    expect(all.map((r) => r.id)).toEqual(["motifspan/card", "motifspan/badge", "motifspan/button", "motifspan/button"]);
    expect(all[1]!.snippet).toBe('<Badge tone="success">Paid</Badge>');
    expect(all[3]!.snippet).toBe('<Button intent="ghost">Download invoice</Button>');
    expect(new Set(all.map((r) => r.importStatement))).toEqual(new Set(['import { Card } from "@motifspan/react";', 'import { Badge } from "@motifspan/react";', 'import { Button } from "@motifspan/react";']));
  });

  it("needs the fork registry to resolve the fork's own component", () => {
    const without = resolveFigma(fixture("checkout-confirmation"), { framework: "react", registries: [registry] });
    expect(without.diagnostics.map((d) => d.code)).toEqual(["MSR101"]);
    const withFork = resolveFigma(fixture("checkout-confirmation"), { framework: "react", registries: [extension, registry] });
    expect(withFork.diagnostics).toEqual([]);
    expect(withFork.resolved[0]!.importStatement).toBe('import { OrderSummary } from "@acme/motifspan-extension";');
  });

  it("reports an adapter the fork does not implement", () => {
    // Upstream Button has a Vue adapter; the fork's OrderSummary does not.
    const report = resolveFigma(fixture("checkout-confirmation"), { framework: "vue", registries: [extension, registry] });
    const missing = report.diagnostics.filter((d) => d.code === "MSR103").map((d) => d.message);
    expect(missing).toHaveLength(1);
    expect(missing[0]).toMatch(/order-summary has no vue adapter/);
    const angular = resolveFigma(fixture("checkout-confirmation"), { framework: "angular", registries: [extension, registry] });
    expect(angular.resolved.find((r) => r.importStatement?.includes("@motifspan/angular"))?.importStatement).toBe('import { MsButton } from "@motifspan/angular";');
  });

  it("explicit overrides win over upstream component names", () => {
    const fork: Registry = { ...extension, components: [{ ...extension.components[0]!, id: "acme/brand-button", figma: undefined, adapters: { react: { status: "supported", package: "@acme/motifspan-extension", export: "BrandButton", example: "x" } } }], overrides: [{ figmaComponent: "Button", id: "acme/brand-button" }] };
    const report = resolveFigma(fixture("checkout-confirmation"), { framework: "react", registries: [fork, extension, registry] });
    const button = report.resolved.find((r) => r.nodeName === "Continue shopping")!;
    expect(button.id).toBe("acme/brand-button");
    expect(button.via).toBe("override");
  });

  it("gives actionable diagnostics for unmapped nodes, invalid variants and unknown variables", () => {
    const report = resolveFigma(fixture("broken"), { framework: "react", registries: [registry], tokenNames: ["surface", "action"] });
    expect(report.diagnostics.map((d) => d.code).sort()).toEqual(["MSR101", "MSR101", "MSR102", "MSR105"]);
    for (const d of report.diagnostics) expect(d.hint).toBeTruthy();
  });
});

describe("generateCodeConnect", () => {
  it("writes React templates from the registry and marks unresolved links", () => {
    const files = generateCodeConnect(registry);
    const button = files.find((f) => f.path === "react/button.figma.ts")!;
    expect(button.contents).toMatch(/^\/\/ url=https:\/\/www\.figma\.com\/design\/REPLACE_FILE_KEY/);
    expect(button.contents).toContain('instance.getEnum("Intent", {"Primary":"primary"');
    expect(button.contents).toContain("UNRESOLVED");
    expect(files.some((f) => f.path === "figma.react.config.json")).toBe(true);
    const resolved = generateCodeConnect(registry, { fileKey: "abc123", nodes: { "motifspan/button": { nodeId: "1:23" } } });
    expect(resolved.find((f) => f.path === "react/button.figma.ts")!.contents).toContain("abc123/Motifspan-UI?node-id=1-23");
  });
});
