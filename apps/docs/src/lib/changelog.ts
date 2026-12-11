/**
 * Turns the repository's CHANGELOG.md (written by `pnpm version-packages`) and the
 * pending `.changeset/*.md` files into data for the docs changelog page, the
 * version menu and search. The format is small and known, so a tiny parser is enough:
 * `## [version](url) - date`, `### Section`, `- item` bullets and plain paragraphs.
 */
import changelogSource from "../../../../CHANGELOG.md?raw";

const changesetFiles = import.meta.glob<string>("../../../../.changeset/*.md", { query: "?raw", import: "default", eager: true });

export interface ReleaseSection { title: string; items: string[] }
export interface Release {
  version: string;
  /** Anchor id on the changelog page, such as `v0-7-0`. */
  id: string;
  url?: string;
  date?: string;
  /** Paragraphs before the first section, as HTML. */
  intro: string[];
  sections: ReleaseSection[];
}
export interface PendingChange { bump: "major" | "minor" | "patch"; packages: string[]; summary: string }

const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Inline Markdown used in the changelog: links, bold, italics and code. Returns safe HTML. */
export function inline(md: string): string {
  const codes: string[] = [];
  let s = md.replace(/`([^`]+)`/g, (_, code: string) => `\u0000${codes.push(code) - 1}\u0000`);
  s = escape(s)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, text: string, href: string) => {
      const external = /^https?:/.test(href);
      const target = href.startsWith("RELEASING.md") || href.startsWith("CHANGELOG.md") ? `https://github.com/afshinhaghighat/mitena-ui/blob/main/${href}` : href;
      return `<a href="${target}"${external ? ' rel="noopener"' : ""}>${text}</a>`;
    })
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>");
  return s.replace(/\u0000(\d+)\u0000/g, (_, i: string) => `<code>${escape(codes[Number(i)]!)}</code>`);
}

export const releaseId = (version: string) => `v${version.replace(/[^\w]+/g, "-")}`;

export function parseChangelog(source: string): { intro: string[]; releases: Release[] } {
  const intro: string[] = [];
  const releases: Release[] = [];
  let release: Release | null = null;
  let section: ReleaseSection | null = null;
  let paragraph: string[] = [];

  const flush = () => {
    if (!paragraph.length) return;
    const html = inline(paragraph.join(" "));
    if (release) release.intro.push(html);
    else intro.push(html);
    paragraph = [];
  };

  for (const raw of source.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (/^# /.test(line)) continue;
    const head = /^## \[?([^\]\s]+)\]?(?:\(([^)]+)\))?(?:\s+-\s+(\S+))?/.exec(line);
    if (head) {
      flush();
      release = { version: head[1]!, id: releaseId(head[1]!), url: head[2], date: head[3], intro: [], sections: [] };
      releases.push(release);
      section = null;
      continue;
    }
    const sub = /^### (.+)/.exec(line);
    if (sub && release) {
      flush();
      section = { title: sub[1]!.trim(), items: [] };
      release.sections.push(section);
      continue;
    }
    const item = /^\s*[-*] (.+)/.exec(line);
    if (item && release) {
      flush();
      if (!section) {
        section = { title: "Changes", items: [] };
        release.sections.push(section);
      }
      section.items.push(inline(item[1]!));
      continue;
    }
    if (!line.trim()) {
      flush();
      continue;
    }
    // A wrapped bullet continues the previous item; anything else is a paragraph.
    if (/^\s{2,}\S/.test(raw) && section?.items.length) {
      section.items[section.items.length - 1] += ` ${inline(line.trim())}`;
    } else paragraph.push(line.trim());
  }
  flush();
  return { intro, releases };
}

export function parseChangeset(source: string): PendingChange | null {
  const m = /^---\s*\n([\s\S]*?)\n---\s*\n([\s\S]*)$/.exec(source.trim());
  if (!m) return null;
  const packages: string[] = [];
  let bump: PendingChange["bump"] = "patch";
  const rank = { patch: 0, minor: 1, major: 2 } as const;
  for (const line of m[1]!.split("\n")) {
    const p = /^\s*["']?([^"':]+)["']?\s*:\s*(major|minor|patch)/.exec(line);
    if (!p) continue;
    packages.push(p[1]!.trim());
    const b = p[2] as PendingChange["bump"];
    if (rank[b] > rank[bump]) bump = b;
  }
  const summary = m[2]!.trim();
  return packages.length && summary ? { bump, packages, summary: inline(summary.replace(/\s*\n\s*/g, " ")) } : null;
}

export const changelog = parseChangelog(changelogSource);
export const releases = changelog.releases;
export const latest = releases[0];

/** Changes merged since the latest release, from `.changeset/*.md` (README.md excluded). */
export const pending: PendingChange[] = Object.entries(changesetFiles)
  .filter(([path]) => !/README\.md$/i.test(path))
  .sort(([a], [b]) => a.localeCompare(b))
  .map(([, src]) => parseChangeset(src))
  .filter((c): c is PendingChange => c !== null)
  .sort((a, b) => ({ major: 0, minor: 1, patch: 2 })[a.bump] - ({ major: 0, minor: 1, patch: 2 })[b.bump]);

/** Plain text of an HTML snippet, for search descriptions. */
export const textOf = (html: string) => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
