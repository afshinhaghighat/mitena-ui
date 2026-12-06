import { expect } from "vitest";

// Small DOM matchers, so these tests read like the rest without pulling in jest-dom.
export interface DomMatchers<R = unknown> {
  toHaveClass(name: string): R;
  toHaveAttribute(name: string, value?: string): R;
  toHaveValue(value: string | number): R;
  toBeInTheDocument(): R;
  toHaveFocus(): R;
  toBeDisabled(): R;
  toHaveTextContent(text: string): R;
}
declare module "vitest" {
  interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown> extends DomMatchers<R> {}
}
const result = (pass: boolean, message: string) => ({ pass, message: () => message });
expect.extend({
  toHaveClass: (el: Element, name: string) => result(el.classList.contains(name), `expected class ${name} on ${el.outerHTML}`),
  toHaveAttribute: (el: Element, name: string, value?: string) => result(value === undefined ? el.hasAttribute(name) : el.getAttribute(name) === value, `expected ${name}="${value}", got "${el.getAttribute(name)}"`),
  toHaveValue: (el: HTMLInputElement, value: string | number) => result(el.value === String(value), `expected value "${value}", got "${el.value}"`),
  toBeInTheDocument: (el: Element | null) => result(!!el && el.ownerDocument.contains(el), "expected element in the document"),
  toHaveFocus: (el: Element) => result(el.ownerDocument.activeElement === el, `expected focus on ${el.outerHTML}, got ${el.ownerDocument.activeElement?.outerHTML}`),
  toBeDisabled: (el: HTMLButtonElement) => result(el.disabled, `expected ${el.outerHTML} to be disabled`),
  toHaveTextContent: (el: Element | null, text: string) => result(!!el?.textContent?.includes(text), `expected text "${text}", got "${el?.textContent}"`),
});
