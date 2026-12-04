import { Component } from "@angular/core";
import { MsIconButton } from "@motifspan/angular";

@Component({
  selector: "example-icon-button",
  imports: [MsIconButton],
  template: `
    <div class="ms-inline" data-gap="2">
      <button msIconButton label="Add to favourites">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M10 17s-6-3.6-6-8a3.5 3.5 0 0 1 6-2.4A3.5 3.5 0 0 1 16 9c0 4.4-6 8-6 8z" /></svg>
      </button>
      <button msIconButton label="Settings" intent="secondary">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="10" cy="10" r="3" /><path d="M10 2v2.5M10 15.5V18M2 10h2.5M15.5 10H18" /></svg>
      </button>
      <button msIconButton label="Delete" intent="danger" size="sm">
        <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 6h12M8 6V4h4v2M6 6l1 11h6l1-11" /></svg>
      </button>
    </div>
  `,
})
export default class Example {}
