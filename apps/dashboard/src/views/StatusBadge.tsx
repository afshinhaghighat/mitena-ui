import { Badge } from "@motifspan/react";
import type { Strings } from "../i18n.ts";
import type { OrderStatus } from "../data.ts";

const tone = { paid: "info", shipped: "success", pending: "warning", refunded: "neutral" } as const;

export function StatusBadge({ status, t }: { status: OrderStatus; t: Strings }) {
  return <Badge tone={tone[status]} dot>{t[status]}</Badge>;
}
