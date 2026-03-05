import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import typography from "../styles/typography.css.js";

/**
 * My Content Component
 * ====================
 *
 * This component displays the "My Content" page.
 * Edit this file to customize your content page.
 */
@customElement("my-content")
export class MyContent extends LitElement {
  static override styles = [typography];

  override render() {
    return html`
      <h1>My Content</h1>
      <p>This is your content page. Customize your application here.</p>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "my-content": MyContent;
  }
}
