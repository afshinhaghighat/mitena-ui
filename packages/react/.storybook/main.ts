import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  framework: "@storybook/react-vite",
  // The extension example shows how a fork-owned component sits next to upstream stories.
  stories: ["../stories/**/*.stories.tsx", "../../../examples/acme-extension/stories/*.stories.tsx"],
  core: { disableTelemetry: true },
  typescript: { reactDocgen: "react-docgen-typescript" },
};
export default config;
