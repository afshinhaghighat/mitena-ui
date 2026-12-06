import type { SVGProps } from "react";
import { icons, type IconName } from "@mitena-ui/core";

/** Renders one of the built-in Lucide icons. Internal: components use it for close buttons, chevrons and the like. */
export function Icon({ name, ...rest }: { name: IconName } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
      dangerouslySetInnerHTML={{ __html: icons[name] }}
    />
  );
}
