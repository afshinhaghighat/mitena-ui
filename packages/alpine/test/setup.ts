// jsdom does not implement modal dialogs; a small stand-in keeps the
// controller logic testable here. Real browsers are covered by Playwright.
const proto = HTMLDialogElement.prototype as any;
if (!proto.showModal || !String(proto.showModal).includes("native")) {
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
