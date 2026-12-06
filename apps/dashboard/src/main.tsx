import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@mitena-ui/styles";
import "./app.css";
import "../../shared/fonts/lahzeh/lahzeh.css";
import { applyThemePreview, listenForThemePreview, themeFromSearch } from "@mitena-ui/dom";
import { App } from "./App.tsx";

// Linkable previews (?theme=dark&brand=pomegranate&locale=fa) and live
// updates from the docs theme editor, which embeds this app in an iframe.
const initial = themeFromSearch(location.search);
applyThemePreview(document, initial);
listenForThemePreview(window, { origins: [location.origin] });

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App initialLocale={(initial.locale as "en" | "de" | "fa" | undefined) ?? "en"} />
  </StrictMode>,
);
