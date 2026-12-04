import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";

const components = defineCollection({
  loader: glob({ pattern: "*.mdx", base: "./src/content/components" }),
  schema: z.object({
    /** Registry ID this page documents. */
    id: z.string(),
    /** One-line guidance on when to reach for it. */
    use: z.string(),
    /** When to pick something else. */
    avoid: z.string().optional(),
  }),
});

export const collections = { components };
