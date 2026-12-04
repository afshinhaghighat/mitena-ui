import type { SVGProps } from "react";

const base = { viewBox: "0 0 20 20", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round", strokeLinejoin: "round", width: 18, height: 18, "aria-hidden": true } as const;

export const IconHome = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M3 9l7-6 7 6v8a1 1 0 0 1-1 1h-4v-5H8v5H4a1 1 0 0 1-1-1z" /></svg>;
export const IconBox = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M3 6l7-3 7 3v8l-7 3-7-3z" /><path d="M3 6l7 3 7-3M10 9v8" /></svg>;
export const IconCog = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><circle cx="10" cy="10" r="2.6" /><path d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M4.7 15.3l1.4-1.4M13.9 6.1l1.4-1.4" /></svg>;
export const IconSun = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><circle cx="10" cy="10" r="3.4" /><path d="M10 2v1.6M10 16.4V18M2 10h1.6M16.4 10H18M4.3 4.3l1.1 1.1M14.6 14.6l1.1 1.1M4.3 15.7l1.1-1.1M14.6 5.4l1.1-1.1" /></svg>;
export const IconMoon = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M16.5 12.3A7 7 0 0 1 7.7 3.5a7 7 0 1 0 8.8 8.8z" /></svg>;
export const IconTruck = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M2 5h10v8H2zM12 8h3.5L18 11v2h-6" /><circle cx="5.5" cy="14.5" r="1.5" /><circle cx="14.5" cy="14.5" r="1.5" /></svg>;
export const IconDownload = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M10 3v10M6 9l4 4 4-4M4 16h12" /></svg>;
export const IconArrow = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M5 10h10M11 6l4 4-4 4" /></svg>;
export const IconLeaf = (p: SVGProps<SVGSVGElement>) => <svg {...base} {...p}><path d="M4 16c0-7 4-11 12-12-1 8-5 12-12 12z" /><path d="M4 16l6-6" /></svg>;

/** Saffron Row logo mark: an arch over a row of threads. */
export function Logo({ size = 30 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true">
      <rect width="32" height="32" rx="9" fill="var(--ms-action)" />
      <path d="M8 23c0-8 3.5-12 8-12s8 4 8 12" stroke="var(--ms-action-text)" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      <path d="M12.5 23v-4M16 23v-6M19.5 23v-4" stroke="var(--ms-action-text)" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
