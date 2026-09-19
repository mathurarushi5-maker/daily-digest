import "./components/App.js";
import "./index.css";
import "@spectrum-web-components/styles";
import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";

@customElement("app-wrapper")
export class AppWrapper extends LitElement {
  override render() {
    return html`<app-root></app-root>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "app-wrapper": AppWrapper;
  }
}
