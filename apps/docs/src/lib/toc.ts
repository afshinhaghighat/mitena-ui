/**
 * On-page table of contents for docs pages.
 *
 * Collects the h2 and h3 headings of the page content (skipping anything inside
 * live examples, dialogs or the footer), gives each one an id if it has none,
 * lists them in the sidebar and marks the section being read as the page scrolls.
 */
const SKIP = ".example, dialog, .docs-footer, [data-toc-skip]";
/** Distance from the top of the viewport, below the sticky header, that counts as "being read". */
const OFFSET = 112;

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || "section"
  );
}

export function initToc(root: Document = document): void {
  const list = root.querySelector<HTMLUListElement>("[data-docs-toc]");
  const main = root.querySelector<HTMLElement>("#content");
  if (!list || !main) return;

  const headings = [...main.querySelectorAll<HTMLHeadingElement>("h2, h3")].filter(
    (h) => !h.closest(SKIP) && h.textContent?.trim(),
  );
  if (headings.length < 2) return;

  const used = new Set([...root.querySelectorAll("[id]")].map((el) => el.id));
  const links = new Map<HTMLHeadingElement, HTMLAnchorElement>();
  for (const heading of headings) {
    if (!heading.id) {
      const base = slugify(heading.textContent!.trim());
      let id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      heading.id = id;
      used.add(id);
    }
    const item = root.createElement("li");
    item.dataset.level = heading.tagName === "H3" ? "3" : "2";
    const link = root.createElement("a");
    link.href = `#${heading.id}`;
    link.textContent = heading.textContent!.trim();
    item.append(link);
    list.append(item);
    links.set(heading, link);
  }

  let current: HTMLAnchorElement | undefined;
  const update = () => {
    let active = headings[0]!;
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top - OFFSET <= 0) active = heading;
      else break;
    }
    // At the very bottom, the last section is the one being read even if its heading never reaches the top.
    const doc = root.documentElement;
    if (Math.ceil(window.scrollY + window.innerHeight) >= doc.scrollHeight - 2) active = headings[headings.length - 1]!;
    const link = links.get(active);
    if (link === current) return;
    current?.removeAttribute("aria-current");
    link?.setAttribute("aria-current", "true");
    current = link;
    // Keep the active entry visible in a long list without moving the page.
    const box = list.closest<HTMLElement>(".docs-toc");
    if (link && box && box.scrollHeight > box.clientHeight) {
      const top = link.offsetTop - box.clientHeight / 2;
      box.scrollTo({ top, behavior: "auto" });
    }
  };

  let frame = 0;
  const schedule = () => {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      update();
    });
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
}
