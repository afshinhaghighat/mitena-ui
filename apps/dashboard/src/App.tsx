import { useEffect, useMemo, useState } from "react";
import { directionOf, formatNumber } from "@motifspan/core";
import { AppShell, Avatar, IconButton, Menu, MotifspanProvider, NavList, SearchInput, Select, ToastProvider } from "@motifspan/react";
import { strings, type AppLocale } from "./i18n.ts";
import { makeOrders, type Order } from "./data.ts";
import { IconBox, IconCog, IconHome, IconMoon, IconSun, Logo } from "./icons.tsx";
import { Overview } from "./views/Overview.tsx";
import { Orders } from "./views/Orders.tsx";
import { Settings } from "./views/Settings.tsx";

type View = "overview" | "orders" | "settings";
const views: View[] = ["overview", "orders", "settings"];
const viewFromHash = (): View => {
  const v = location.hash.replace("#/", "") as View;
  return views.includes(v) ? v : "overview";
};

function useHtmlAttribute(name: string): [string | null, (value: string) => void] {
  const html = document.documentElement;
  const [value, setValue] = useState(html.getAttribute(name));
  useEffect(() => {
    const observer = new MutationObserver(() => setValue(html.getAttribute(name)));
    observer.observe(html, { attributes: true, attributeFilter: [name] });
    return () => observer.disconnect();
  }, [html, name]);
  return [value, (v) => html.setAttribute(name, v)];
}

export function App({ initialLocale }: { initialLocale: AppLocale }) {
  const [view, setView] = useState<View>(viewFromHash);
  const [locale, setLocale] = useState<AppLocale>(initialLocale);
  const [theme, setTheme] = useHtmlAttribute("data-ms-theme");
  const [query, setQuery] = useState("");
  const [orders, setOrders] = useState<Order[]>(() => makeOrders());
  const t = strings[locale];

  useEffect(() => {
    const onHash = () => setView(viewFromHash());
    addEventListener("hashchange", onHash);
    return () => removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    html.lang = locale;
    html.dir = directionOf(locale);
  }, [locale]);

  // The theme editor can switch locale through the preview bridge.
  useEffect(() => {
    const onPreview = (e: Event) => {
      const next = (e as CustomEvent<{ locale?: string }>).detail.locale;
      if (next === "en" || next === "de" || next === "fa") setLocale(next);
    };
    document.documentElement.addEventListener("ms:theme-preview", onPreview);
    return () => document.documentElement.removeEventListener("ms:theme-preview", onPreview);
  }, []);

  const go = (v: View) => () => {
    location.hash = `#/${v}`;
  };
  const pending = useMemo(() => orders.filter((o) => o.status === "pending").length, [orders]);
  const dark = theme === "dark";

  const sidebar = (
    <div className="dash-sidebar">
      <a className="dash-brand" href="#/overview">
        <Logo />
        <span>
          <strong>{t.appName}</strong>
          <small>{t.appTagline}</small>
        </span>
      </a>
      <NavList
        label={t.navigation}
        items={[
          { label: t.navOverview, href: "#/overview", icon: <IconHome />, current: view === "overview" },
          { label: t.navOrders, href: "#/orders", icon: <IconBox />, current: view === "orders", count: formatNumber(pending, locale) },
          { label: t.navSettings, href: "#/settings", icon: <IconCog />, current: view === "settings" },
        ]}
      />
      <div className="dash-sidebar-card">
        <span className="dash-motif" aria-hidden="true" />
        <p>{t.lowStockBody}</p>
        <a href="#/orders">{t.reorder} →</a>
      </div>
    </div>
  );

  const header = (
    <div className="dash-header">
      <SearchInput
        aria-label={t.search}
        placeholder={t.search}
        value={query}
        onChange={(e) => {
          setQuery(e.currentTarget.value);
          if (view !== "orders") location.hash = "#/orders";
        }}
        className="dash-search"
      />
      <div className="dash-header-actions">
        <Select aria-label={t.language} value={locale} onChange={(e) => setLocale(e.currentTarget.value as AppLocale)} options={[{ value: "en", label: "English" }, { value: "de", label: "Deutsch" }, { value: "fa", label: "فارسی" }]} />
        <IconButton label={t.toggleTheme} aria-pressed={dark} onClick={() => setTheme(dark ? "light" : "dark")}>
          {dark ? <IconSun /> : <IconMoon />}
        </IconButton>
        <Menu
          label={<Avatar name="Leila Ahmadi" size="sm" />}
          ariaLabel={t.account}
          buttonIntent="ghost"
          align="end"
          items={[{ label: t.navSettings, onSelect: go("settings") }, { label: t.helpCenter, href: "https://github.com/afshinhaghighat/motifspan-ui" }, { type: "separator" }, { label: t.signOut, intent: "danger" }]}
        />
      </div>
    </div>
  );

  return (
    <MotifspanProvider locale={locale}>
      <ToastProvider>
        <AppShell sidebar={sidebar} header={header} navigationLabel={t.navigation}>
          {view === "overview" && <Overview t={t} locale={locale} orders={orders} />}
          {view === "orders" && <Orders t={t} locale={locale} orders={orders} setOrders={setOrders} query={query} setQuery={setQuery} />}
          {view === "settings" && <Settings t={t} locale={locale} />}
        </AppShell>
      </ToastProvider>
    </MotifspanProvider>
  );
}
