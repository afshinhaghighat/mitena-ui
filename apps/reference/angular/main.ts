// The library ships partial-compiled (ngc) code; the JIT compiler links it in
// the browser so this screen needs no Angular CLI build step.
import "@angular/compiler";
import "@motifspan/styles";
import "../shared/screen.css";
import { enableProdMode, provideZonelessChangeDetection } from "@angular/core";
import { bootstrapApplication } from "@angular/platform-browser";
import { TeamSettings } from "./team-settings.ts";

if (import.meta.env.PROD) enableProdMode();

bootstrapApplication(TeamSettings, { providers: [provideZonelessChangeDetection()] }).catch((error) => console.error(error));
