import { html, css } from "lit";
import { customElement, state } from "lit/decorators.js";
import "@spectrum-web-components/theme/sp-theme.js";
import "@spectrum-web-components/theme/src/spectrum-two/themes.js";
import "@spectrum-web-components/bundle/elements.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-home.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-briefcase.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-list-bulleted.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-checkmark-circle.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-menu.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-close.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-calendar.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-document.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-flag.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-paste.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-binoculars.js";
import "@spectrum-web-components/icons-workflow/icons/sp-icon-user-group.js";
import { store } from "../store/store.js";
import { StoreConnectedElement } from "./shared/StoreConnectedElement.js";
import "./shared/ToastManager.js";
import "./shared/AddProjectDialog.js";
import "./shared/MeetingsPanel.js";
import "./shared/ProfileCard.js";
import "./shared/OnboardingFlow.js";
import "./shared/EditProfileDialog.js";
import "./shared/GenerateReportDialog.js";
import "./DashboardView.js";
import "./ProjectsView.js";
import "./TicketsView.js";
import "./TasksView.js";
import "./RoadmapView.js";
import "./SnippetsView.js";
import "./CompetitorIntelView.js";
import "./CustomersView.js";

type Route = "dashboard" | "projects" | "tickets" | "tasks" | "roadmap" | "snippets" | "competitor-intel" | "customers";

const ROUTES: { id: Route; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "competitor-intel", label: "Market watch" },
  { id: "projects", label: "Projects" },
  { id: "tasks", label: "Tasks" },
  { id: "tickets", label: "Kanban board" },
  { id: "customers", label: "Clients tracker" },
  { id: "roadmap", label: "Roadmap" },
  { id: "snippets", label: "Snippets" },
];

@customElement("app-root")
export class App extends StoreConnectedElement {
  @state()
  private currentRoute: Route = "dashboard";

  @state()
  private searchQuery = "";

  @state()
  private mobileSidebarOpen = false;

  @state()
  private meetingsPanelOpen = false;

  @state()
  private editProfileOpen = false;

  @state()
  private reportDialogOpen = false;

  static override styles = css`
    :host {
      display: block;
      min-height: 100vh;
    }

    .shell {
      display: flex;
      min-height: 100vh;
      background: var(--dd-bg);
    }

    .sidebar {
      width: 260px;
      flex-shrink: 0;
      background: var(--dd-sidebar-bg);
      color: var(--dd-sidebar-text);
      display: flex;
      flex-direction: column;
      padding: 24px 16px;
      box-sizing: border-box;
      gap: 20px;
      position: sticky;
      top: 0;
      height: 100vh;
      overflow-y: auto;
    }

    .brand {
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 0 8px;
    }

    .brand-mark {
      width: 32px;
      height: 32px;
      border-radius: 9px;
      background: var(--dd-accent-light);
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      color: var(--dd-sidebar-bg);
      flex-shrink: 0;
    }

    .brand-name {
      font-size: 17px;
      font-weight: 700;
      letter-spacing: -0.01em;
    }

    .create-button {
      width: 100%;
    }

    sp-sidenav {
      flex: 1;
    }

    sp-sidenav-item[selected] {
      --mod-sidenav-item-background-default-selected: rgba(255, 255, 255, 0.12);
      --mod-sidenav-background-hover-selected: rgba(255, 255, 255, 0.18);
      --mod-sidenav-background-key-focus-selected: rgba(255, 255, 255, 0.18);
      --mod-sidenav-border-radius: 12px;
      --mod-sidenav-gap: 0px;
      display: block;
      margin-block-end: 4px;
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: 12px;
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
    }

    sp-sidenav-item:not([selected]):hover {
      --mod-sidenav-background-hover: rgba(255, 255, 255, 0.12);
      --mod-sidenav-border-radius: 12px;
      --mod-sidenav-gap: 0px;
      display: block;
      margin-block-end: 4px;
      border: 1px solid rgba(255, 255, 255, 0.22);
      border-radius: 12px;
      backdrop-filter: blur(6px);
      -webkit-backdrop-filter: blur(6px);
    }

    .main {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
    }

    .topbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      padding: 20px 32px;
      flex-wrap: wrap;
    }

    .topbar-left {
      display: flex;
      align-items: center;
      gap: 12px;
      flex: 1;
      min-width: 220px;
    }

    .menu-toggle {
      display: none;
    }

    sp-search {
      max-width: 360px;
      width: 100%;
      --mod-search-border-radius: 999px;
    }

    .calendar-toggle {
      background: var(--dd-pill-bg);
      border: 1px solid var(--dd-border);
      border-radius: 50%;
    }

    .topbar-actions {
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .report-button {
      white-space: nowrap;
    }

    .content {
      flex: 1;
      padding: 0 32px 32px;
      box-sizing: border-box;
    }

    .backdrop {
      display: none;
    }

    @media (max-width: 1024px) {
      .sidebar {
        position: fixed;
        inset-block: 0;
        inset-inline-start: 0;
        z-index: 300;
        transform: translateX(-100%);
        transition: transform 0.2s ease;
        box-shadow: 8px 0 24px rgba(0, 0, 0, 0.15);
      }

      .sidebar.open {
        transform: translateX(0);
      }

      .menu-toggle {
        display: inline-flex;
      }

      .backdrop.open {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.3);
        z-index: 250;
      }

      .content {
        padding: 0 20px 24px;
      }

      .topbar {
        padding: 16px 20px;
      }
    }

    @media (max-width: 640px) {
      .topbar {
        flex-direction: column;
        align-items: stretch;
      }

      .topbar-left {
        min-width: 0;
      }

      sp-search {
        max-width: none;
      }

      .profile-pill {
        align-self: flex-end;
      }

      .topbar-actions {
        justify-content: space-between;
      }

      .report-button {
        flex: 1;
      }
    }
  `;

  private hashChangeHandler = () => this.updateRouteFromHash();

  override connectedCallback(): void {
    super.connectedCallback();
    this.updateRouteFromHash();
    window.addEventListener("hashchange", this.hashChangeHandler);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.removeEventListener("hashchange", this.hashChangeHandler);
  }

  private updateRouteFromHash(): void {
    const hash = window.location.hash.slice(1) as Route;
    this.currentRoute = ROUTES.some((r) => r.id === hash) ? hash : "dashboard";
    this.mobileSidebarOpen = false;
  }

  private navigate(route: Route): void {
    window.location.hash = route;
  }

  private toggleMobileSidebar(): void {
    this.mobileSidebarOpen = !this.mobileSidebarOpen;
  }

  private toggleMeetingsPanel(): void {
    this.meetingsPanelOpen = !this.meetingsPanelOpen;
  }

  private closeMeetingsPanel(): void {
    this.meetingsPanelOpen = false;
  }

  private openEditProfile(): void {
    this.editProfileOpen = true;
  }

  private closeEditProfile(): void {
    this.editProfileOpen = false;
  }

  private openReportDialog(): void {
    this.reportDialogOpen = true;
  }

  private closeReportDialog(): void {
    this.reportDialogOpen = false;
  }

  private handleSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value;
  }

  private renderRouteContent() {
    switch (this.currentRoute) {
      case "projects":
        return html`<projects-view .searchQuery=${this.searchQuery}></projects-view>`;
      case "customers":
        return html`<customers-view .searchQuery=${this.searchQuery}></customers-view>`;
      case "tickets":
        return html`<tickets-view .searchQuery=${this.searchQuery}></tickets-view>`;
      case "tasks":
        return html`<tasks-view .searchQuery=${this.searchQuery}></tasks-view>`;
      case "roadmap":
        return html`<roadmap-view .searchQuery=${this.searchQuery}></roadmap-view>`;
      case "snippets":
        return html`<snippets-view .searchQuery=${this.searchQuery}></snippets-view>`;
      case "competitor-intel":
        return html`<competitor-intel-view .searchQuery=${this.searchQuery}></competitor-intel-view>`;
      case "dashboard":
      default:
        return html`<dashboard-view .searchQuery=${this.searchQuery}></dashboard-view>`;
    }
  }

  private routeIcon(route: Route) {
    switch (route) {
      case "dashboard":
        return html`<sp-icon-home slot="icon"></sp-icon-home>`;
      case "projects":
        return html`<sp-icon-briefcase slot="icon"></sp-icon-briefcase>`;
      case "customers":
        return html`<sp-icon-user-group slot="icon"></sp-icon-user-group>`;
      case "tickets":
        return html`<sp-icon-list-bulleted slot="icon"></sp-icon-list-bulleted>`;
      case "tasks":
        return html`<sp-icon-checkmark-circle slot="icon"></sp-icon-checkmark-circle>`;
      case "roadmap":
        return html`<sp-icon-flag slot="icon"></sp-icon-flag>`;
      case "snippets":
        return html`<sp-icon-paste slot="icon"></sp-icon-paste>`;
      case "competitor-intel":
        return html`<sp-icon-binoculars slot="icon"></sp-icon-binoculars>`;
      default:
        return html``;
    }
  }

  override render() {
    if (!store.data.onboardingComplete) {
      return html`
        <sp-theme color="light" scale="medium" system="spectrum-two">
          <onboarding-flow></onboarding-flow>
        </sp-theme>
      `;
    }

    return html`
      <sp-theme
        color="light"
        scale="medium"
        system="spectrum-two"
        style="
          --spectrum-accent-color-900: var(--dd-accent);
          --spectrum-accent-color-1000: #244a37;
          --spectrum-accent-color-1100: #1a3628;
          --spectrum-accent-color-200: #dcefe4;
          --spectrum-accent-color-300: #c2e3d0;
        "
      >
        <div class="shell">
          <div
            class="backdrop ${this.mobileSidebarOpen ? "open" : ""}"
            @click=${this.toggleMobileSidebar}
          ></div>
          <nav class="sidebar ${this.mobileSidebarOpen ? "open" : ""}" aria-label="Primary">
            <sp-theme color="dark" system="spectrum-two" style="display:contents;">
              <div class="brand">
                <span class="brand-mark">DD</span>
                <span class="brand-name">Daily Digest</span>
                <sp-action-button
                  class="menu-toggle"
                  quiet
                  size="s"
                  label="Close navigation"
                  style="margin-inline-start:auto;"
                  @click=${this.toggleMobileSidebar}
                >
                  <sp-icon-close slot="icon"></sp-icon-close>
                </sp-action-button>
              </div>
            </sp-theme>

            <!--
              Rendered outside the dark sp-theme: its modal dialog is portalled to the
              document root by the overlay system, so it must stay in the ambient
              light theme to get a proper background and centered placement.
            -->
            <add-project-dialog class="create-button"></add-project-dialog>

            <sp-theme color="dark" system="spectrum-two" style="display:contents;">
              <sp-sidenav
                label="Main navigation"
                value=${this.currentRoute}
                manage-tab-index
                @change=${(e: Event) => {
                  const value = (e.target as HTMLElement & { value: string }).value as Route;
                  this.navigate(value);
                }}
              >
                ${ROUTES.map(
                  (r) => html`
                    <sp-sidenav-item
                      value=${r.id}
                      href="#${r.id}"
                      label=${r.label}
                      .selected=${r.id === this.currentRoute}
                    >
                      ${this.routeIcon(r.id)}
                    </sp-sidenav-item>
                  `
                )}
              </sp-sidenav>

              <profile-card
                .name=${store.data.profile.name}
                .designation=${store.data.profile.designation}
                .avatarInitials=${store.data.profile.avatarInitials}
                .avatarPhoto=${store.data.profile.avatarPhoto ?? ""}
                .links=${store.data.profile.links}
                @edit-profile=${this.openEditProfile}
              ></profile-card>
            </sp-theme>
          </nav>

          <div class="main">
            <header class="topbar">
              <div class="topbar-left">
                <sp-action-button
                  class="menu-toggle"
                  quiet
                  label="Open navigation"
                  @click=${this.toggleMobileSidebar}
                >
                  <sp-icon-menu slot="icon"></sp-icon-menu>
                </sp-action-button>
                <sp-search
                  label="Search projects, tasks, tickets, and backlog"
                  placeholder="Search Daily Digest…"
                  .value=${this.searchQuery}
                  @input=${this.handleSearchInput}
                ></sp-search>
              </div>
              <div class="topbar-actions">
                <sp-button
                  class="report-button"
                  variant="accent"
                  size="m"
                  @click=${this.openReportDialog}
                >
                  <sp-icon-document slot="icon"></sp-icon-document>
                  Generate report
                </sp-button>
                <sp-action-button
                  class="calendar-toggle"
                  quiet
                  size="m"
                  label="Open my meetings calendar"
                  @click=${this.toggleMeetingsPanel}
                >
                  <sp-icon-calendar slot="icon"></sp-icon-calendar>
                </sp-action-button>
              </div>
            </header>

            <div class="content">${this.renderRouteContent()}</div>
          </div>
        </div>
        <meetings-panel
          ?open=${this.meetingsPanelOpen}
          @close-panel=${this.closeMeetingsPanel}
        ></meetings-panel>
        <edit-profile-dialog
          ?open=${this.editProfileOpen}
          @close-panel=${this.closeEditProfile}
        ></edit-profile-dialog>
        <generate-report-dialog
          ?open=${this.reportDialogOpen}
          @close-panel=${this.closeReportDialog}
        ></generate-report-dialog>
        <toast-manager></toast-manager>
      </sp-theme>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "app-root": App;
  }
}

// Ensure the store module is evaluated (seeds/loads data) before first paint.
void store;
