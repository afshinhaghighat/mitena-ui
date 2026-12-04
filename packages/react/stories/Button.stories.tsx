import type { Meta, StoryObj } from "@storybook/react-vite";
import { buttonContract } from "@motifspan/core";
import { Button, Inline } from "../src/index.ts";

const meta = {
  title: "Actions/Button",
  component: Button,
  args: { children: "Save changes", intent: "primary", size: "md", loading: false, disabled: false },
  argTypes: {
    intent: { control: "inline-radio", options: [...buttonContract.variants.intent] },
    size: { control: "inline-radio", options: [...buttonContract.variants.size] },
  },
  parameters: { docs: { description: { component: "Registry ID `motifspan/button`. Figma: Button (Intent, Size, Label, Loading, Disabled)." } } },
} satisfies Meta<typeof Button>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Intents: Story = {
  render: (args) => (
    <Inline>
      {buttonContract.variants.intent.map((intent) => (
        <Button key={intent} {...args} intent={intent}>{intent[0]!.toUpperCase() + intent.slice(1)}</Button>
      ))}
    </Inline>
  ),
};

export const Sizes: Story = {
  render: (args) => (
    <Inline>
      {buttonContract.variants.size.map((size) => (
        <Button key={size} {...args} size={size}>Size {size}</Button>
      ))}
    </Inline>
  ),
};

export const Loading: Story = { args: { loading: true, children: "Saving" } };
export const Disabled: Story = { args: { disabled: true } };
