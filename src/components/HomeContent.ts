import { LitElement, html } from "lit";
import { customElement } from "lit/decorators.js";
import "@spectrum-web-components/bundle/elements.js";
import typography from "../styles/typography.css.js";

/**
 * Home Content Component
 * ======================
 *
 * This component displays the home page content.
 * Edit this file to customize your home page.
 */
@customElement("home-content")
export class HomeContent extends LitElement {
  static override styles = [typography];

  override render() {
    return html`
      <h1>Welcome to My App</h1>
      <p>This is your home page. Add your content here.</p>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "home-content": HomeContent;
  }
}
