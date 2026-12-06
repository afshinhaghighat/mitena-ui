# @mitena-ui/motion

Animated text effects for [Mitena UI](https://github.com/afshinhaghighat/mitena-ui), built with [Motion](https://motion.dev). Ten effects for headings, hero lines and small moments of delight, in React, Astro and plain HTML.

| Effect | What it does |
|---|---|
| Blur text | Words sharpen out of a blur as they scroll into view |
| Circular text | Text set around a ring that turns slowly and slows down on hover, with an optional center |
| Dynamic text | Cycles through words in place with a soft lift and blur |
| Focus text | Hovering a word keeps it sharp and softly blurs the others |
| Glitch text | Color-split slices jitter over the text, on hover or all the time |
| Gradient text | A brand gradient drifts across the letters |
| Shimmer text | A band of light sweeps across muted text, for loading or thinking states |
| Split text | Letters rise into place one after another |
| Typewriter | Types each word, pauses, deletes it and moves on, with a blinking caret |
| Wavy text | Letters bob in a continuous wave |

**Accessible by default.** The full text is always in the page as a visually hidden copy, and the animated letters are hidden from screen readers, so the text is read once and in full. Rotating words (dynamic, typewriter) are announced as one list. With `prefers-reduced-motion: reduce`, every effect shows its final, still text. Colors come from the brand tokens, so effects follow `data-mi-brand` and dark mode.

```sh
npm install @mitena-ui/motion @mitena-ui/styles
```

```ts
import "@mitena-ui/styles/mitena.css";
import "@mitena-ui/motion/text-effects.css";
```

## React

```tsx
import { BlurText, CircularText, DynamicText, Typewriter, GradientText } from "@mitena-ui/motion/react";

<BlurText as="h1">Ship interfaces people enjoy</BlurText>
<h2>Built for <DynamicText words={["designers", "developers", "teams"]} /></h2>
<Typewriter words={["Fast.", "Accessible.", "Yours."]} />
<CircularText size="9rem" center={<Logo />}>Mitena UI · Open source · </CircularText>
<GradientText as="strong">free forever</GradientText>
```

## Astro

```astro
---
import BlurText from "@mitena-ui/motion/astro/BlurText.astro";
---
<BlurText as="h1" text="Ship interfaces people enjoy" />
```

## Plain HTML

```html
<h1 class="mi-text-effect" data-mi-text-effect="blur">Ship interfaces people enjoy</h1>
<span class="mi-text-effect" data-mi-text-effect="typewriter" data-words="Fast.|Accessible.|Yours."></span>
<script type="module">import "@mitena-ui/motion/auto";</script>
```

Options are data attributes: `data-by`, `data-stagger` (blur, split), `data-height`, `data-duration` (wavy, circular), `data-words`, `data-interval` (dynamic), `data-speed`, `data-pause`, `data-loop` (typewriter), `data-trigger="always"` (glitch). `initTextEffects(root)` starts effects in new markup and returns a function that stops them.

CSS custom properties: `--mi-circular-size`, `--mi-circular-font-size`, `--mi-dynamic-color`, `--mi-typewriter-caret`, `--mi-focus-blur`, `--mi-gradient-duration`, `--mi-shimmer-duration`.

## Credits

Animation by [Motion](https://motion.dev) (MIT). The effects are original implementations.

## License

MIT © [Afshin Haghighatnia](https://afshin.dev)
