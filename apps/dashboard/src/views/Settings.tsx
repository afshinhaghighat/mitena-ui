import { useState, type FormEvent } from "react";
import { AlertDialog, Button, Callout, Card, ErrorSummary, Field, Heading, Input, RadioGroup, Select, Stack, Switch, Tabs, Textarea, useToast } from "@motifspan/react";
import type { AppLocale, Strings } from "../i18n.ts";

export function Settings({ t }: { t: Strings; locale: AppLocale }) {
  const toast = useToast();
  const [name, setName] = useState("Saffron Row");
  const [email, setEmail] = useState("hello@saffronrow.example");
  const [errors, setErrors] = useState<{ fieldId: string; message: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [closeOpen, setCloseOpen] = useState(false);
  const [closed, setClosed] = useState(false);
  const errorFor = (id: string) => errors.find((e) => e.fieldId === id)?.message;

  async function save(event: FormEvent) {
    event.preventDefault();
    const next: typeof errors = [];
    if (!name.trim()) next.push({ fieldId: "shop-name", message: t.shopNameRequired });
    if (!/^\S+@\S+\.\S+$/.test(email)) next.push({ fieldId: "shop-email", message: t.emailInvalid });
    setErrors(next);
    if (next.length) return;
    setSaving(true);
    await new Promise((r) => setTimeout(r, 700));
    setSaving(false);
    toast.show({ title: t.saved, tone: "success" });
  }

  const profile = (
    <form className="dash-form" onSubmit={save} noValidate>
      <Stack gap={6}>
        {errors.length > 0 && <ErrorSummary title={t.fixErrors} errors={errors} />}
        <Field label={t.shopName} hint={t.shopNameHint} error={errorFor("shop-name")} required id="shop-name">
          <Input value={name} onChange={(e) => setName(e.currentTarget.value)} autoComplete="organization" />
        </Field>
        <Field label={t.email} error={errorFor("shop-email")} required id="shop-email">
          <Input type="email" value={email} onChange={(e) => setEmail(e.currentTarget.value)} autoComplete="email" />
        </Field>
        <Field label={t.currency} id="shop-currency">
          <Select defaultValue="EUR" options={[{ value: "EUR", label: "Euro (€)" }, { value: "USD", label: "US dollar ($)" }, { value: "IRR", label: "Iranian rial (﷼)" }]} />
        </Field>
        <Field label={t.about} optional id="shop-about">
          <Textarea rows={3} defaultValue="Small-batch saffron, sumac and hand-thrown ceramics from Isfahan and Berlin." />
        </Field>
        <div className="ms-form-actions">
          <Button type="submit" loading={saving}>{t.save}</Button>
        </div>
      </Stack>
    </form>
  );

  const notifications = (
    <Stack gap={6} className="dash-form">
      <Switch label={t.notifyOrders} description={t.notifyOrdersBody} defaultChecked />
      <Switch label={t.notifyStock} description={t.notifyStockBody} />
      <RadioGroup legend={t.digest} name="digest" defaultValue="mon" options={[{ value: "never", label: t.digestNone }, { value: "mon", label: t.digestMon }, { value: "fri", label: t.digestFri }]} />
    </Stack>
  );

  const danger = (
    <Stack gap={4} className="dash-form">
      {closed ? (
        <Callout tone="danger" title={t.shopClosed} live />
      ) : (
        <Card variant="outlined" padding="md" className="dash-danger">
          <Stack gap={3}>
            <Heading level={3}>{t.closeShop}</Heading>
            <p className="ms-text-muted">{t.closeShopBody}</p>
            <div><Button intent="danger" onClick={() => setCloseOpen(true)}>{t.closeShopConfirm}</Button></div>
          </Stack>
        </Card>
      )}
      <AlertDialog
        open={closeOpen}
        onOpenChange={setCloseOpen}
        title={t.closeShopTitle}
        description={t.closeShopDialog}
        confirmLabel={t.closeShopConfirm}
        cancelLabel={t.cancel}
        intent="danger"
        onConfirm={() => {
          setClosed(true);
          setCloseOpen(false);
        }}
      />
    </Stack>
  );

  return (
    <Stack gap={6}>
      <header className="dash-page-head">
        <div>
          <Heading level={1}>{t.settingsTitle}</Heading>
          <p className="ms-text-muted">{t.settingsSub}</p>
        </div>
      </header>
      <Card padding="lg">
        <Tabs
          label={t.settingsTitle}
          items={[
            { value: "profile", label: t.profile, content: profile },
            { value: "notifications", label: t.notifications, content: notifications },
            { value: "danger", label: t.danger, content: danger },
          ]}
        />
      </Card>
    </Stack>
  );
}
