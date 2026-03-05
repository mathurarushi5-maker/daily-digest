import { LitElement, html, css } from "lit";
import { customElement, state, property } from "lit/decorators.js";
import { consume } from "@lit/context";
import "@spectrum-web-components/theme/sp-theme.js";
import "@spectrum-web-components/theme/src/spectrum-two/themes.js";
import "@uec-labs/sidenav/ue-sidenav.js";
import "@uec-labs/sidenav/ue-sidenav-item.js";
import "@uec-labs/sidenav/ue-sidenav-create-button.js";
import "@unified-experience-components/header/ue-header-container.js";
import "@unified-experience-components/account-menu/ue-account-menu.js";
import "@unified-experience-components/account-menu/ue-account-popover.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-home.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-app.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-cloud.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-contrast.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-folder.js";
import "@spectrum-web-components/bundle/elements.js";
import { IMSContext } from "../contexts/IMSContext.js";
import type { Ims } from "../utils/IMS.js";
import "./HomeContent.js";
import "./MyContent.js";


@customElement("app-root")
export class App extends LitElement {
  @state()
  private colorMode: "light" | "dark" = "light";

  @state()
  private currentRoute: string = "home";

  @consume({ context: IMSContext, subscribe: true })
  @property({ attribute: false })
  ims: Ims | null = null;

  static override styles = css`
    :host {
      display: flex;
      background-color: var(--spectrum-global-color-gray-100);
    }

    .root {
      display: flex;
      flex-direction: column;
      height: 100vh;
      width: 100vw;
    }

    .main-area {
      display: flex;
      flex: 1;
      background-color: var(--spectrum-global-color-gray-100);
    }

    .content {
      border-top-left-radius: var(--spectrum-global-dimension-size-100);
      flex: 1;
      padding: 32px;
      background-color: white;
    }

    ue-sidenav {
      height: 100%;
    }
  `;

  private hashChangeHandler = () => this.updateRouteFromHash();

  override connectedCallback(): void {
    super.connectedCallback();
    // Load color mode preference from localStorage or system preference
    const stored = localStorage.getItem("colorMode");
    if (stored === "dark" || stored === "light") {
      this.colorMode = stored;
    } else {
      const prefersDark = window.matchMedia(
        "(prefers-color-scheme: dark)"
      ).matches;
      this.colorMode = prefersDark ? "dark" : "light";
    }

    this.updateRouteFromHash();
    window.addEventListener("hashchange", this.hashChangeHandler);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("hashchange", this.hashChangeHandler);
  }

  private updateRouteFromHash(): void {
    const hash = window.location.hash.slice(1) || "home";
    this.currentRoute = hash;
  }

  private toggleColorMode(): void {
    this.colorMode = this.colorMode === "light" ? "dark" : "light";
    localStorage.setItem("colorMode", this.colorMode);
  }

  private handleSignIn(): void {
    this.ims?.adobeIMS?.signIn();
  }

  private handleLogout = (): void => {
    this.ims?.logout();
  };

  private getInitialsAvatar(name: string): string {
    const initials = name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100">
      <rect width="100" height="100" rx="50" fill="%234b4b4b"/>
      <text x="50" y="50" text-anchor="middle" dominant-baseline="central"
        font-family="Adobe Clean, sans-serif" font-size="40" font-weight="700"
        fill="white">${initials}</text>
    </svg>`;
    return `data:image/svg+xml,${svg}`;
  }

  private renderRouteContent() {
    switch (this.currentRoute) {
      case "my-content":
        return html`<my-content></my-content>`;
      case "home":
      default:
        return html`<home-content></home-content>`;
    }
  }

  override render() {
    const isSignedIn = !!this.ims?.tokenData?.token;
    const profile = this.ims?.profileData;
    const copyrightLabel = `Copyright © ${new Date().getFullYear()} Adobe. All rights reserved.`;

    return html`
      <sp-theme color=${this.colorMode} scale="medium" system="spectrum-two">
        <div class="root">
          <ue-header-container
            style=${`--ue-header-min-height-desktop: 56px; ${
              this.colorMode === "dark"
                ? "background: var(--spectrum-background-layer-1-color)"
                : ""
            }`}
            ?isSignedIn=${isSignedIn}
          >
            <sp-icon-app size="xxl" slot="brand" label="logo"></sp-icon-app>
            <span
              slot="doc-meta"
              style="margin-bottom: 6px; margin-right: 6px; display: flex; align-items: center; gap: 6px;"
            >
              <sp-icon-cloud slot="icon"></sp-icon-cloud>
              <p>App Name</p>
            </span>
            <sp-action-button
              quiet
              slot="utilities"
              label=${this.colorMode === "light"
                ? "Switch to dark color mode"
                : "Switch to light color mode"}
              @click=${this.toggleColorMode}
            >
              <sp-icon-contrast slot="icon" size="s"></sp-icon-contrast>
            </sp-action-button>
            <ue-account-menu
              slot="account-menu"
              @ue-sign-in=${this.handleSignIn}
            >
              ${isSignedIn && profile
                ? html`
                    <ue-account-popover
                      username=${profile.displayName || profile.name || "User"}
                      email=${profile.email || ""}
                      avatar=${this.getInitialsAvatar(profile.displayName || profile.name || "User")}
                      org="Spectrum Design System"
                      manage="https://account.adobe.com"
                      local-label="Quick Links"
                      copyright-label=${copyrightLabel}
                      @ue-sign-out=${this.handleLogout}
                    >
                      <sp-menu-item slot="local" @click=${() => {}}>
                        Custom link 1
                      </sp-menu-item>

                      <sp-menu-item slot="legal" @click=${() => {}}>
                        Privacy
                      </sp-menu-item>
                    </ue-account-popover>
                  `
                : html``}
            </ue-account-menu>
          </ue-header-container>
          <div
            class="main-area"
            style=${this.colorMode === "dark" &&
            "background: var(--spectrum-background-layer-1-color)"}
          >
            <ue-sidenav active-id=${this.currentRoute}>
              <ue-sidenav-create-button
                slot="create-button"
                accessible-label="Create"
              >
                New File
              </ue-sidenav-create-button>
              <ue-sidenav-item id="home" label="Home" href="#home">
                <sp-icon-home slot="icon"></sp-icon-home>
              </ue-sidenav-item>
              <ue-sidenav-item
                id="my-content"
                label="My Content"
                href="#my-content"
              >
                <sp-icon-folder slot="icon"></sp-icon-folder>
              </ue-sidenav-item>
            </ue-sidenav>
            <div
              class="content"
              style=${this.colorMode === "dark" && "background: #181818"}
            >
              ${this.renderRouteContent()}
            </div>
          </div>
        </div>
      </sp-theme>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "app-root": App;
  }
}
