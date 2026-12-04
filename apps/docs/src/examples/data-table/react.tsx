import { useState } from "react";
import { Badge, DataTable, type Column } from "@motifspan/react";

interface Order { id: string; customer: string; status: "Paid" | "Shipped" | "Pending"; total: number }

const rows: Order[] = [
  { id: "SR-1042", customer: "Leila Ahmadi", status: "Paid", total: 93.04 },
  { id: "SR-1041", customer: "Jonas Weber", status: "Shipped", total: 246.26 },
  { id: "SR-1040", customer: "Mina Karimi", status: "Pending", total: 64.83 },
  { id: "SR-1039", customer: "Sofia Rossi", status: "Shipped", total: 111.03 },
];
const tone = { Paid: "info", Shipped: "success", Pending: "warning" } as const;

const columns: Column<Order>[] = [
  { key: "id", header: "Order", sortable: true, rowHeader: true },
  { key: "customer", header: "Customer", sortable: true },
  { key: "status", header: "Status", sortable: true, render: (o) => <Badge tone={tone[o.status]} dot>{o.status}</Badge> },
  { key: "total", header: "Total", sortable: true, align: "end", render: (o) => `€${o.total.toFixed(2)}` },
];

export default function Example() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <DataTable
      caption="Recent orders"
      columns={columns}
      rows={rows}
      getRowId={(o) => o.id}
      defaultSort={{ key: "id", direction: "descending" }}
      selectable
      selected={selected}
      onSelectionChange={setSelected}
      bulkActions={(ids) => <span>{ids.length} selected</span>}
    />
  );
}
