/**
 * On-page table of contents for docs pages.
 *
 * Collects the h2 and h3 headings of the page content (skipping anything inside
 * live examples, dialogs or the footer), gives each one an id if it has none,
 * lists them in the sidebar and marks the section being read as the page scrolls.
 */
const SKIP = ".example, dialog, .docs-footer, [data-toc-skip]";
/** Extra room below the sticky header that still counts as "at the top". */
const SLACK = 24;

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
  // Anchor jumps stop where the page's scroll-padding puts them (just under the sticky header),
  // so a heading counts as reached once its top is within that line plus a little slack.
  const threshold = () => (parseFloat(getComputedStyle(root.documentElement).scrollPaddingTop) || 0) + SLACK;

  const setActive = (link: HTMLAnchorElement | undefined) => {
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

  const update = () => {
    const line = threshold();
    let active = headings[0]!;
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top <= line) active = heading;
      else break;
    }
    // At the very bottom, short last sections can never reach the top line: take the last
    // heading that is on screen at all.
    const doc = root.documentElement;
    if (Math.ceil(window.scrollY + window.innerHeight) >= doc.scrollHeight - 2) {
      const visible = headings.filter((h) => h.getBoundingClientRect().top < window.innerHeight);
      active = visible[visible.length - 1] ?? active;
    }
    setActive(links.get(active));
  };

  // A clicked entry becomes active right away, and stays so while the jump settles,
  // even when the target sits near the bottom and cannot scroll to the top.
  let pinned = false;
  let idle = 0;
  list.addEventListener("click", (event) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a");
    if (!link) return;
    setActive(link);
    pinned = true;
    clearTimeout(idle);
    idle = window.setTimeout(() => (pinned = false), 400);
  });
  const release = () => (pinned = false);
  window.addEventListener("wheel", release, { passive: true });
  window.addEventListener("touchstart", release, { passive: true });
  window.addEventListener("keydown", release);

  let frame = 0;
  const schedule = () => {
    if (pinned) {
      // Keep the pin until scrolling has been quiet for a moment.
      clearTimeout(idle);
      idle = window.setTimeout(() => (pinned = false), 150);
      return;
    }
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
