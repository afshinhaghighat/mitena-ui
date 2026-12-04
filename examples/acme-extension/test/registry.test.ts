import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { registry as upstream, resolveFigma, validateRegistry, type FigmaFixture, type Registry } from "@motifspan/registry";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const fork = JSON.parse(readFileSync(resolve(root, "registry.json"), "utf8")) as Registry;
const fixture = (name: string) => JSON.parse(readFileSync(resolve(root, "../../packages/registry/fixtures", name), "utf8")) as FigmaFixture;

describe("fork registry", () => {
  it("validates against the installed upstream registry with every file present", () => {
    const diagnostics = validateRegistry(fork, { upstream, fileExists: (p) => existsSync(resolve(root, p)) });
    expect(diagnostics).toEqual([]);
  });

  it("depends only on IDs upstream defines", () => {
    const ids = new Set(upstream.components.map((c) => c.id));
    for (const dep of fork.components[0]!.dependencies!) expect(ids.has(dep)).toBe(true);
  });

  it("fails clearly when upstream moves outside the supported range", () => {
    const diagnostics = validateRegistry(fork, { upstream: { ...upstream, version: "1.0.0" } });
    expect(diagnostics.map((d) => d.code)).toContain("MSR004");
  });

  it("resolves the checkout frame: acme/order-summary from the fork, buttons from upstream", () => {
    const report = resolveFigma(fixture("checkout-confirmation.figma.json"), { framework: "react", registries: [fork, upstream] });
    expect(report.diagnostics.filter((d) => d.level === "error")).toEqual([]);
    const summary = report.resolved.find((r) => r.id === "acme/order-summary")!;
    expect(summary.registry).toBe("@acme/motifspan-extension");
    expect(summary.importStatement).toBe('import { OrderSummary } from "@acme/motifspan-extension";');
    expect(report.resolved.some((r) => r.id === "motifspan/button" && r.registry === "@motifspan/registry")).toBe(true);
  });

  it("reports an unsupported adapter instead of guessing", () => {
    const report = resolveFigma(fixture("checkout-confirmation.figma.json"), { framework: "alpine", registries: [fork, upstream] });
    expect(report.diagnostics.some((d) => d.code === "MSR103" && d.message.includes("acme/order-summary"))).toBe(true);
  });
});
