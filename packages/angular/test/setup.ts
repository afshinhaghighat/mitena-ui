// jsdom does not implement modal dialogs; a small stand-in keeps the
// controller logic testable here. Real browsers are covered by Playwright.
const proto = (globalThis as any).HTMLDialogElement?.prototype;
if (proto && (!proto.showModal || !String(proto.showModal).includes("native"))) {
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  proto.close = function (this: HTMLDialogElement, value?: string) {
    if (!this.hasAttribute("open")) return;
    this.removeAttribute("open");
    if (value !== undefined) this.returnValue = value;
    this.dispatchEvent(new Event("close"));
  };
}

// Partial declarations from the ngc build are linked at runtime by the JIT compiler.
import "@angular/compiler";
import { getTestBed } from "@angular/core/testing";
import { BrowserTestingModule, platformBrowserTesting } from "@angular/platform-browser/testing";

// The DOM tests use TestBed; the server rendering test brings its own platform.
if (typeof document !== "undefined") getTestBed().initTestEnvironment(BrowserTestingModule, platformBrowserTesting());

import { afterEach } from "vitest";
import { TestBed } from "@angular/core/testing";

afterEach(() => {
  if (typeof document !== "undefined") TestBed.resetTestingModule();
});
