import type { ComponentType } from "react";
import { MotifspanProvider } from "@motifspan/react";

const modules = import.meta.glob<{ default: ComponentType }>("../examples/*/react.tsx", { eager: true });

/** Renders one React example as an island; server-rendered, then hydrated. */
export default function ReactExample({ slug }: { slug: string }) {
  const Example = modules[`../examples/${slug}/react.tsx`]?.default;
  if (!Example) return <p>Missing example: {slug}</p>;
  return (
    <MotifspanProvider>
      <Example />
    </MotifspanProvider>
  );
}
