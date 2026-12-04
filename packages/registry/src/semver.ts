/**
 * Minimal semver range support for compatibility checks: exact versions,
 * `^`, `~`, comparators (`>=1.2.0 <2.0.0`), `x` wildcards, `*` and `||`.
 */
type Version = [number, number, number];

export function parseVersion(input: string): Version | null {
  const m = /^v?(\d+)\.(\d+)\.(\d+)(?:-[\w.]+)?$/.exec(input.trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
}

function cmp(a: Version, b: Version): number {
  return a[0] - b[0] || a[1] - b[1] || a[2] - b[2];
}

function partial(input: string): { v: Version; parts: number } | null {
  const m = /^v?(\d+|x|\*)(?:\.(\d+|x|\*))?(?:\.(\d+|x|\*))?$/.exec(input.trim());
  if (!m) return null;
  const raw = [m[1], m[2], m[3]];
  let parts = 0;
  const v = raw.map((p) => {
    if (p === undefined || p === "x" || p === "*") return 0;
    parts++;
    return Number(p);
  }) as Version;
  return { v, parts };
}

function comparator(token: string, version: Version): boolean {
  if (token === "*" || token === "" || token === "x") return true;
  if (token.startsWith("^") || token.startsWith("~")) {
    const p = partial(token.slice(1));
    if (!p) return false;
    const [maj, min, pat] = p.v;
    let upper: Version;
    if (token[0] === "~") upper = p.parts >= 2 ? [maj, min + 1, 0] : [maj + 1, 0, 0];
    else if (maj > 0 || p.parts === 1) upper = [maj + 1, 0, 0];
    else if (min > 0 || p.parts === 2) upper = [0, min + 1, 0];
    else upper = [0, 0, pat + 1];
    return cmp(version, p.v) >= 0 && cmp(version, upper) < 0;
  }
  const m = /^(>=|<=|>|<|=)?(.+)$/.exec(token)!;
  const op = m[1] ?? "=";
  const p = partial(m[2]!);
  if (!p) return false;
  if (op === "=" && p.parts < 3) {
    const [maj, min] = p.v;
    const upper: Version = p.parts === 1 ? [maj + 1, 0, 0] : p.parts === 2 ? [maj, min + 1, 0] : [Infinity, 0, 0];
    return cmp(version, p.v) >= 0 && cmp(version, upper) < 0;
  }
  const c = cmp(version, p.v);
  return op === ">=" ? c >= 0 : op === "<=" ? c <= 0 : op === ">" ? c > 0 : op === "<" ? c < 0 : c === 0;
}

export function satisfies(version: string, range: string): boolean {
  const v = parseVersion(version);
  if (!v) return false;
  return range.split("||").some((set) =>
    set
      .trim()
      .split(/\s+/)
      .every((token) => comparator(token, v)),
  );
}

export function isValidRange(range: string): boolean {
  return range.split("||").every((set) => set.trim().split(/\s+/).every((t) => /^(\^|~|>=|<=|>|<|=)?(v?(\d+|x|\*)(\.(\d+|x|\*)){0,2}(-[\w.]+)?|\*)?$/.test(t)));
}
