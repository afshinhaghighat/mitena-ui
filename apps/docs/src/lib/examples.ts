/**
 * Example sources, keyed by "<slug>/<framework>". The raw text is shown in the
 * code tab; the live preview renders the same files.
 */
const raw = import.meta.glob<string>(["../examples/*/*.{tsx,astro,html,vue}", "../examples/*/angular.ts"], { query: "?raw", import: "default", eager: true });
const astro = import.meta.glob<{ default: unknown }>("../examples/*/astro.astro", { eager: true });

const key = (path: string) => {
  const m = path.match(/examples\/([^/]+)\/(react|astro|alpine|html|vue|angular)\./);
  return m ? `${m[1]}/${m[2]}` : path;
};

export const sources: Record<string, string> = Object.fromEntries(Object.entries(raw).map(([p, s]) => [key(p), s]));
export const astroExamples: Record<string, unknown> = Object.fromEntries(Object.entries(astro).map(([p, m]) => [key(p), m.default]));

export const languageOf = { react: "tsx", astro: "astro", alpine: "html", html: "html", vue: "vue", angular: "ts" } as const;
