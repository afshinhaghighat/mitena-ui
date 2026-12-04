import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { formatCurrency } from "@motifspan/core";
import { Badge, Button, DataTable, EmptyState, SearchInput, Stack } from "../src/index.ts";
import { filterRows } from "@motifspan/core";

const orders = [
  { id: "MS-1042", customer: "Leila Ahmadi", status: "Paid", total: 248 },
  { id: "MS-1043", customer: "Jonas Becker", status: "Refunded", total: 89.5 },
  { id: "MS-1044", customer: "Émile Laurent", status: "Pending", total: 1320 },
  { id: "MS-1045", customer: "Sara Rostami", status: "Paid", total: 42 },
];
const tone = { Paid: "success", Refunded: "neutral", Pending: "warning" } as const;

const meta = { title: "Data/DataTable", component: DataTable } satisfies Meta<typeof DataTable>;
export default meta;

export const Orders: StoryObj = {
  render: function Render() {
    const [q, setQ] = useState("");
    const rows = filterRows(orders, q, (r) => [r.id, r.customer, r.status]);
    return (
      <Stack>
        <SearchInput aria-label="Filter orders" placeholder="Filter by customer or status" value={q} onChange={(e) => setQ(e.target.value)} />
        <DataTable
          caption="Recent orders"
          rows={rows}
          getRowId={(r) => r.id}
          selectable
          bulkActions={(ids) => <Button size="sm" intent="ghost">Export {ids.length}</Button>}
          defaultSort={{ key: "id", direction: "ascending" }}
          empty={<EmptyState title="No matching orders" description="Try another name or status." />}
          columns={[
            { key: "id", header: "Order", sortable: true, rowHeader: true },
            { key: "customer", header: "Customer", sortable: true },
            { key: "status", header: "Status", sortable: true, render: (r) => <Badge tone={tone[r.status as keyof typeof tone]} dot>{r.status}</Badge> },
            { key: "total", header: "Total", sortable: true, align: "end", render: (r) => formatCurrency(r.total, { locale: "en-GB", currency: "EUR" }) },
          ]}
        />
      </Stack>
    );
  },
};

export const Loading: StoryObj = {
  render: () => <DataTable caption="Recent orders" rows={[]} loading getRowId={(r: { id: string }) => r.id} columns={[{ key: "id", header: "Order" }, { key: "customer", header: "Customer" }, { key: "total", header: "Total" }]} />,
};
