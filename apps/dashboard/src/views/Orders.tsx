import { useMemo, useState } from "react";
import { filterRows, formatDate, formatNumber, sortRows, type SortState } from "@mitena-ui/core";
import { AlertDialog, Button, DataTable, DescriptionList, Drawer, EmptyState, Heading, Inline, Pagination, SegmentedControl, Stack, useToast, type Column } from "@mitena-ui/react";
import type { AppLocale, Strings } from "../i18n.ts";
import type { Order, OrderStatus } from "../data.ts";
import { money } from "../money.ts";
import { IconDownload, IconTruck } from "../icons.tsx";
import { StatusBadge } from "./StatusBadge.tsx";

const PAGE = 10;

interface Props {
  t: Strings;
  locale: AppLocale;
  orders: Order[];
  setOrders: (fn: (orders: Order[]) => Order[]) => void;
  query: string;
  setQuery: (q: string) => void;
}

export function Orders({ t, locale, orders, setOrders, query, setQuery }: Props) {
  const toast = useToast();
  const [status, setStatus] = useState<"all" | OrderStatus>("all");
  const [sort, setSort] = useState<SortState | null>({ key: "date", direction: "descending" });
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<Order | null>(null);
  const [confirmRefund, setConfirmRefund] = useState(false);

  const filtered = useMemo(() => {
    const byStatus = status === "all" ? orders : orders.filter((o) => o.status === status);
    return filterRows(byStatus, query, (o) => [o.id, o.customer, o.city, o.channel]);
  }, [orders, status, query]);
  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE));
  const current = Math.min(page, pageCount);
  // Sort the full result, then page it; the table keeps the same order for the page.
  const pageRows = useMemo(
    () => sortRows(filtered, sort, (o, key) => o[key as keyof Order], locale).slice((current - 1) * PAGE, current * PAGE),
    [filtered, sort, locale, current],
  );

  const columns: Column<Order>[] = [
    { key: "id", header: t.order, sortable: true, rowHeader: true, render: (o) => <button type="button" className="mi-link dash-link-button" onClick={() => setOpen(o)}>{o.id}</button> },
    { key: "customer", header: t.customer, sortable: true, render: (o) => <span className="dash-cell-stack"><strong>{o.customer}</strong><small className="mi-text-muted">{o.city}</small></span> },
    { key: "date", header: t.date, sortable: true, accessor: (o) => o.date, render: (o) => formatDate(o.date, locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) },
    { key: "channel", header: t.channel, sortable: true },
    { key: "status", header: t.status, sortable: true, render: (o) => <StatusBadge status={o.status} t={t} /> },
    { key: "items", header: t.items, sortable: true, align: "end", render: (o) => formatNumber(o.items, locale) },
    { key: "total", header: t.total, sortable: true, align: "end", render: (o) => <span className="dash-num">{money(o.total, locale)}</span> },
  ];

  const markShipped = (ids: string[]) => {
    setOrders((all) => all.map((o) => (ids.includes(o.id) && o.status !== "refunded" ? { ...o, status: "shipped" } : o)));
    setSelected([]);
    toast.show({ title: t.markedShipped(ids.length), tone: "success" });
  };

  return (
    <Stack gap={6}>
      <header className="dash-page-head">
        <div>
          <Heading level={1}>{t.ordersTitle}</Heading>
          <p className="mi-text-muted">{t.ordersSub}</p>
        </div>
        <Button intent="secondary" iconStart={<IconDownload />} onClick={() => toast.show({ title: t.exported, description: t.exportedBody, tone: "info" })}>{t.exportCsv}</Button>
      </header>

      <SegmentedControl
        label={t.status}
        name="status"
        value={status}
        onValueChange={(v) => {
          setStatus(v as typeof status);
          setPage(1);
        }}
        options={[{ value: "all", label: t.all }, { value: "pending", label: t.pending }, { value: "paid", label: t.paid }, { value: "shipped", label: t.shipped }, { value: "refunded", label: t.refunded }]}
      />

      <DataTable
        caption={t.ordersCaption}
        captionHidden
        columns={columns}
        rows={pageRows}
        getRowId={(o) => o.id}
        sort={sort}
        onSortChange={(s) => {
          setSort(s);
          setPage(1);
        }}
        selectable
        selected={selected}
        onSelectionChange={setSelected}
        bulkActions={(ids) => (
          <Inline gap={2}>
            <span>{t.selected(ids.length)}</span>
            <Button size="sm" iconStart={<IconTruck />} onClick={() => markShipped(ids)}>{t.markShipped}</Button>
          </Inline>
        )}
        empty={
          <EmptyState
            title={t.noResults}
            description={t.noResultsBody}
            action={<Button intent="secondary" onClick={() => { setQuery(""); setStatus("all"); }}>{t.clearFilters}</Button>}
          />
        }
      />
      {filtered.length > PAGE && <Pagination page={current} pageCount={pageCount} onPageChange={setPage} />}

      <Drawer
        side="end"
        title={open ? `${t.order} ${open.id}` : t.orderDetails}
        description={open ? formatDate(open.date, locale, { dateStyle: "full", timeStyle: "short" }) : undefined}
        open={open !== null}
        onOpenChange={(o) => !o && setOpen(null)}
        footer={
          open && open.status !== "refunded" ? (
            <Button intent="danger" onClick={() => setConfirmRefund(true)}>{t.refund}</Button>
          ) : undefined
        }
      >
        {open && (
          <Stack gap={4}>
            <StatusBadge status={open.status} t={t} />
            <DescriptionList
              items={[
                { term: t.customer, description: open.customer },
                { term: t.shipTo, description: open.city },
                { term: t.channel, description: open.channel },
                { term: t.items, description: formatNumber(open.items, locale) },
                { term: t.payment, description: "Visa ···· 4242" },
                { term: t.total, description: <strong className="dash-num">{money(open.total, locale)}</strong> },
              ]}
            />
          </Stack>
        )}
      </Drawer>

      <AlertDialog
        open={confirmRefund}
        onOpenChange={setConfirmRefund}
        title={t.refundTitle}
        description={t.refundBody}
        confirmLabel={t.refund}
        cancelLabel={t.cancel}
        intent="danger"
        onConfirm={async () => {
          await new Promise((r) => setTimeout(r, 600));
          if (open) setOrders((all) => all.map((o) => (o.id === open.id ? { ...o, status: "refunded" } : o)));
          setConfirmRefund(false);
          setOpen(null);
          toast.show({ title: t.refunded1, tone: "success" });
        }}
      />
    </Stack>
  );
}
