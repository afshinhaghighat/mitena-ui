import { useId, type HTMLAttributes, type ReactNode } from "react";
import { Badge, Button, Callout, Card, CardBody, CardFooter, CardHeader, CardTitle, Skeleton, useMotifspan, type BadgeProps } from "@motifspan/react";
import { labelsFor, type OrderSummaryLabels } from "./labels.ts";

export interface OrderLine {
  id: string;
  name: string;
  quantity: number;
  /** Price of one unit in the order currency, in major units (12.5 = 12.50). */
  unitPrice: number;
}

export type PaymentStatus = "paid" | "pending" | "refunded";

export interface Order {
  number: string;
  /** ISO 4217 code, e.g. "EUR". */
  currency: string;
  lines: OrderLine[];
  shipping?: number;
  /** A positive amount that is subtracted from the subtotal. */
  discount?: number;
  tax?: number;
  payment: PaymentStatus;
}

export type OrderSummaryStatus = "ready" | "loading" | "error";

export interface OrderSummaryProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  /** Required when `status` is "ready". */
  order?: Order;
  status: OrderSummaryStatus;
  /** BCP 47 locale for labels and currency. Defaults to the nearest MotifspanProvider. */
  locale?: string;
  /** Called by the retry button in the error state. */
  onRetry?: () => void;
  /** Shows the retry button as busy while a retry is in flight. */
  retrying?: boolean;
  /** Extra actions in the ready state, such as "Track order". */
  actions?: ReactNode;
  labels?: Partial<OrderSummaryLabels>;
  headingLevel?: 2 | 3 | 4;
}

const paymentTone: Record<PaymentStatus, NonNullable<BadgeProps["tone"]>> = { paid: "success", pending: "warning", refunded: "neutral" };

/** Order totals in major units. Exported so apps and tests share the same math. */
export function orderTotals(order: Order) {
  const subtotal = order.lines.reduce((sum, line) => sum + line.quantity * line.unitPrice, 0);
  const total = subtotal + (order.shipping ?? 0) - (order.discount ?? 0) + (order.tax ?? 0);
  return { subtotal, total: Math.max(0, Math.round(total * 100) / 100) };
}

/**
 * A fork-owned composition (`acme/order-summary`) built only from public
 * Motifspan exports: Card, Badge, Button, Callout and Skeleton. All visual
 * decisions come from Motifspan tokens, so any theme override applies.
 */
export function OrderSummary({ order, status, locale, onRetry, retrying = false, actions, labels: overrides, headingLevel = 2, className, ...rest }: OrderSummaryProps) {
  const context = useMotifspan();
  const lang = locale ?? context.locale;
  const t = labelsFor(lang, overrides);
  const headingId = useId();
  const Heading = `h${headingLevel}` as "h2";
  const classes = ["acme-order-summary", className].filter(Boolean).join(" ");

  if (status === "loading" || (status === "ready" && !order)) {
    return (
      <Card as="section" variant="outlined" className={classes} data-status="loading" aria-labelledby={headingId} aria-busy="true" {...rest}>
        <CardHeader>
          <CardTitle as={Heading} id={headingId}>{t.heading}</CardTitle>
        </CardHeader>
        <CardBody>
          <p className="ms-visually-hidden" role="status">{t.loading}</p>
          <div className="acme-order-summary__skeleton" aria-hidden="true">
            <Skeleton width="45%" />
            <Skeleton width="80%" />
            <Skeleton width="65%" />
            <Skeleton shape="rect" height="2.5rem" />
          </div>
        </CardBody>
      </Card>
    );
  }

  if (status === "error") {
    return (
      <Card as="section" variant="outlined" className={classes} data-status="error" aria-labelledby={headingId} {...rest}>
        <CardHeader>
          <CardTitle as={Heading} id={headingId}>{t.heading}</CardTitle>
        </CardHeader>
        <CardBody>
          <Callout tone="danger" title={t.errorTitle} role="alert">
            <p>{t.errorBody}</p>
          </Callout>
        </CardBody>
        {onRetry && (
          <CardFooter>
            <Button intent="secondary" onClick={onRetry} loading={retrying}>{t.retry}</Button>
          </CardFooter>
        )}
      </Card>
    );
  }

  const money = new Intl.NumberFormat(lang, { style: "currency", currency: order!.currency });
  const { subtotal, total } = orderTotals(order!);
  return (
    <Card as="section" variant="outlined" className={classes} data-status="ready" aria-labelledby={headingId} {...rest}>
      <CardHeader className="acme-order-summary__header">
        <div>
          <p className="acme-order-summary__eyebrow">{t.heading}</p>
          <CardTitle as={Heading} id={headingId}>{t.order(order!.number)}</CardTitle>
        </div>
        <Badge tone={paymentTone[order!.payment]} dot>{t.status[order!.payment]}</Badge>
      </CardHeader>
      <CardBody>
        <ul className="acme-order-summary__lines">
          {order!.lines.map((line) => (
            <li key={line.id}>
              <span>{t.quantity(line.quantity, line.name)}</span>
              <span>{money.format(line.quantity * line.unitPrice)}</span>
            </li>
          ))}
        </ul>
        <dl className="acme-order-summary__totals">
          <div><dt>{t.subtotal}</dt><dd>{money.format(subtotal)}</dd></div>
          {order!.shipping !== undefined && <div><dt>{t.shipping}</dt><dd>{order!.shipping === 0 ? t.freeShipping : money.format(order!.shipping)}</dd></div>}
          {!!order!.discount && <div><dt>{t.discount}</dt><dd>−{money.format(order!.discount)}</dd></div>}
          {order!.tax !== undefined && <div><dt>{t.tax}</dt><dd>{money.format(order!.tax)}</dd></div>}
          <div className="acme-order-summary__total"><dt>{t.total}</dt><dd>{money.format(total)}</dd></div>
        </dl>
      </CardBody>
      {actions && <CardFooter className="acme-order-summary__actions">{actions}</CardFooter>}
    </Card>
  );
}
