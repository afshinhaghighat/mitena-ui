import type { Preview } from "@storybook/react-vite";
import "@mitena-ui/styles";
import "./fonts.css";
import "../../../apps/shared/fonts/lahzeh/lahzeh.css";
import { ThemeScope } from "../src/index.ts";

const preview: Preview = {
  globalTypes: {
    theme: { description: "Theme", toolbar: { title: "Theme", items: ["light", "dark"], dynamicTitle: true } },
    brand: { description: "Brand", toolbar: { title: "Brand", items: ["mitena", "pomegranate"], dynamicTitle: true } },
    locale: { description: "Locale and direction", toolbar: { title: "Locale", items: ["en", "de", "fa"], dynamicTitle: true } },
  },
  initialGlobals: { theme: "light", brand: "mitena", locale: "en" },
  decorators: [
    (Story, ctx) => (
      <ThemeScope root theme={ctx.globals.theme} brand={ctx.globals.brand} locale={ctx.globals.locale} style={{ padding: 32, minHeight: "100vh" }}>
        <Story />
      </ThemeScope>
    ),
  ],
  parameters: { layout: "fullscreen", controls: { expanded: true } },
};
export default preview;
