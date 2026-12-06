import { formatDate, formatNumber } from "@mitena-ui/core";
import { Badge, Button, Callout, Card, CardBody, CardHeader, CardTitle, Grid, Heading, Progress, Stack, Stat } from "@mitena-ui/react";
import type { AppLocale, Strings } from "../i18n.ts";
import { weeklyRevenue, type Order } from "../data.ts";
import { money } from "../money.ts";
import { IconArrow, IconLeaf } from "../icons.tsx";
import { StatusBadge } from "./StatusBadge.tsx";

function Sparkline({ values, label }: { values: number[]; label: string }) {
  const max = Math.max(...values);
  const min = Math.min(...values);
  const pts = values.map((v, i) => `${(i / (values.length - 1)) * 100},${36 - ((v - min) / (max - min)) * 30}`).join(" ");
  return (
    <svg className="dash-spark" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={label}>
      <polyline points={`0,40 ${pts} 100,40`} fill="var(--mi-action-subtle)" stroke="none" />
      <polyline points={pts} fill="none" stroke="var(--mi-action)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
    </svg>
  );
}

export function Overview({ t, locale, orders }: { t: Strings; locale: AppLocale; orders: Order[] }) {
  const week = orders.slice(0, 36);
  const revenue = weeklyRevenue.reduce((a, b) => a + b, 0);
  const shipped = week.filter((o) => o.status === "shipped").length;
  const pct = (n: number) => formatNumber(n, locale, { style: "percent", maximumFractionDigits: 1 });

  return (
    <Stack gap={6}>
      <header className="dash-hero">
        <div>
          <p className="mi-eyebrow">{formatDate(Date.UTC(2026, 10, 30), locale, { weekday: "long", day: "numeric", month: "long" })}</p>
          <Heading level={1}>{t.greeting}</Heading>
          <p className="mi-text-muted">{t.greetingSub}</p>
        </div>
        <Button intent="secondary" iconEnd={<IconArrow className="dash-flip" />} onClick={() => (location.hash = "#/orders")}>{t.viewAll}</Button>
      </header>

      <Grid min="13rem" gap={4} className="dash-stats">
        <Card padding="md" className="dash-stat-card">
          <Stat label={t.revenue} value={money(revenue, locale)} trend={{ value: pct(0.124), direction: "up", label: t.vsLastWeek }} />
          <Sparkline values={weeklyRevenue} label={t.revenue} />
        </Card>
        <Card padding="md"><Stat label={t.orders} value={formatNumber(week.length * 9, locale)} trend={{ value: pct(0.061), direction: "up", label: t.vsLastWeek }} /></Card>
        <Card padding="md"><Stat label={t.avgOrder} value={money(revenue / (week.length * 9), locale)} trend={{ value: pct(0.018), direction: "down", label: t.vsLastWeek }} /></Card>
        <Card padding="md"><Stat label={t.returns} value={pct(0.021)} trend={{ value: pct(0.004), direction: "down", label: t.vsLastWeek }} /></Card>
      </Grid>

      <div className="dash-two-col">
        <Card>
          <CardHeader className="dash-card-head">
            <CardTitle>{t.recentOrders}</CardTitle>
            <a className="mi-link" href="#/orders">{t.viewAll}</a>
          </CardHeader>
          <CardBody>
            <ul className="dash-recent">
              {orders.slice(0, 6).map((o) => (
                <li key={o.id}>
                  <span className="dash-recent-id">{o.id}</span>
                  <span>
                    <strong>{o.customer}</strong>
                    <small className="mi-text-muted">{o.city} · {formatDate(o.date, locale, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</small>
                  </span>
                  <StatusBadge status={o.status} t={t} />
                  <span className="dash-num">{money(o.total, locale)}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Stack gap={4}>
          <Card padding="md">
            <Stack gap={3}>
              <CardTitle>{t.fulfilment}</CardTitle>
              <Progress value={shipped} max={week.length} label={t.packed} valueText={`${formatNumber(shipped, locale)} / ${formatNumber(week.length, locale)}`} />
              <div className="dash-chips">
                <Badge tone="success" dot>{t.shipped}</Badge>
                <Badge tone="warning" dot>{t.pending}</Badge>
                <Badge tone="brand">Web</Badge>
                <Badge tone="accent">Wholesale</Badge>
              </div>
            </Stack>
          </Card>
          <Callout tone="warning" title={t.lowStock} icon={<IconLeaf />}>
            <p>{t.lowStockBody}</p>
            <Button size="sm" intent="secondary">{t.reorder}</Button>
          </Callout>
        </Stack>
      </div>
    </Stack>
  );
}
