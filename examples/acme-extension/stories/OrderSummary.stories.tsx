import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@motifspan/react";
import { OrderSummary } from "../src/index.ts";
import "../src/order-summary.css";
import { sampleOrder } from "../examples/order-summary/data.ts";

const meta = {
  title: "Extensions/Acme/Order Summary",
  component: OrderSummary,
  args: { status: "ready", order: sampleOrder, onRetry: () => {} },
  argTypes: { status: { control: "inline-radio", options: ["ready", "loading", "error"] } },
  parameters: { docs: { description: { component: "Fork-owned `acme/order-summary`, composed from public Motifspan exports. Its registry entry lives in the extension, not upstream." } } },
} satisfies Meta<typeof OrderSummary>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {
  args: { actions: <><Button>Track order</Button><Button intent="ghost">Download invoice</Button></> },
};
export const Loading: Story = { args: { status: "loading" } };
export const ErrorState: Story = { name: "Error", args: { status: "error" } };
export const Retrying: Story = { args: { status: "error", retrying: true } };
export const PaymentPending: Story = { args: { order: { ...sampleOrder, payment: "pending", currency: "USD" } } };
