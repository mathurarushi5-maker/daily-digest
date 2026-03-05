# Spectrum Web Components Starter

A prototyping template for building web applications with [Spectrum Web Components](https://opensource.adobe.com/spectrum-web-components/) (SWC), **Lit**, and **Vite**. Includes full AI coding assistant support with rules, component references, and MCP server configs for Claude, Cursor, Codex, and VS Code Copilot.

## What are Spectrum Web Components?

[Spectrum Web Components](https://opensource.adobe.com/spectrum-web-components/) is Adobe's open-source implementation of the [Spectrum](https://spectrum.adobe.com/) design system, built on web standards (Lit/Web Components). It's the same component library used to build Adobe's web applications — Photoshop on the web, Express, Firefly, Illustrator, and more.

This template uses SWC with the **Spectrum 2** theme (`spectrum-two`) to prototype web apps that look and feel like production Adobe products, with built-in accessibility, theming, and responsive behavior.

- [SWC documentation and storybook](https://opensource.adobe.com/spectrum-web-components/storybook/)
- [Spectrum design system](https://spectrum.adobe.com/)

## Quick start

```bash
pnpm install
pnpm dev
```

## What's included

- **[Spectrum Web Components](https://opensource.adobe.com/spectrum-web-components/)** v1.11.2 with `spectrum-two` theme
- **Lit 3** with TypeScript decorators (`@customElement`, `@property`, `@state`)
- **IMS authentication** via Lit Context (token + API key for Adobe services)
- **Hash-based routing** with sidenav navigation
- **Dark/light theme** toggle with OS preference detection
- **Unified Experience header** and sidenav components
- **AI agent configuration** for multiple tools (see below)

## Example prompts

Once you've opened this project in your AI coding tool, try these prompts to get started:

### Build a page

> "Create a new settings page with a form for display name, email, and notification preferences using checkboxes. Add it to the sidenav with a settings icon."

> "Add a dashboard page with a grid of cards showing project thumbnails, names, and last-modified dates. Each card should have an action menu with rename, duplicate, and delete options."

### Add features

> "Add a file upload feature to the home page using a dropzone with an illustrated message. Show a progress bar during upload and a success toast when done."

> "Create a confirmation dialog that appears when the user clicks delete on a card. Use the destructive alert dialog pattern."

> "Add a data table to the my-content page that shows file name, type, size, and date columns. Make rows selectable with an action bar that appears on selection."

### Work with Adobe services

> "Use the Firefly API to add an image generation feature. Add a text field for the prompt and a button that generates an image and displays it in a card."

> "Add a Photoshop integration that lets users upload an image and apply a background removal action."

### Styling and layout

> "Create a two-pane layout using split-view with a file tree on the left and a preview panel on the right."

> "Add a tabbed interface with overview, details, and activity tabs. Use compact quiet tabs."

### Common patterns

> "Add a search bar that filters a list of items in real time as the user types."

> "Create a toast notification system that shows success/error messages from anywhere in the app."

> "Add a combobox for font selection with autocomplete filtering."

## Project structure

```
src/
  main.ts                      Entry point
  components/
    App.ts                     App shell (header, sidenav, routing, theme)
    HomeContent.ts             Home page
    MyContent.ts               Content page
  contexts/
    IMSContext.ts              Lit Context for IMS auth
    IMSProvider.ts             Provides IMS to component tree
  styles/
    typography.css.ts          Shared typography tokens
  utils/
    IMS.ts                     Authentication singleton
```

## AI agent support

This template includes configuration for multiple AI coding tools:

| Directory        | Tool           | Contents                                    |
| ---------------- | -------------- | ------------------------------------------- |
| `.agents/`       | Generic agents | Rules, skills, MCP config (source of truth) |
| `.claude/`       | Claude Code    | Copy of `.agents/`                          |
| `.codex/`        | OpenAI Codex   | Copy of `.agents/`                          |
| `.cursor/rules/` | Cursor         | Custom rules + security rules               |
| `.vscode/`       | VS Code        | MCP config + auto-run tasks                 |
| `CLAUDE.md`      | Claude Code    | Project instructions                        |
| `AGENTS.md`      | Generic agents | Project instructions                        |
| `.mcp.json`      | MCP clients    | Figma, Playwright, Adobe tools              |

## Scripts

| Command        | Description                            |
| -------------- | -------------------------------------- |
| `pnpm dev`     | Start HTTPS dev server with hot reload |
| `pnpm build`   | Production build to `dist/`            |
| `pnpm preview` | Serve the production build locally     |
| `pnpm lint`    | TypeScript type check + ESLint         |

## Prerequisites

- Node.js (see `.nvmrc`)
- pnpm

## Support

For questions and support, join the [#adp-protopack](https://adobe.enterprise.slack.com/archives/C08QHHYC5SR) Slack channel.
