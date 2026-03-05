# Getting Started — Lit 3 + Spectrum Web Components

## Prerequisites

- Node.js 20.19+ (or 22.12+)
- pnpm (or npm 8+)

## 1. Scaffold with Vite

```bash
npm create vite@latest my-swc-app -- --template lit-ts
cd my-swc-app
npm install
```

## 2. Install Spectrum Web Components

Always install `@spectrum-web-components/theme`. Then add individual components as needed.

```bash
npm install @spectrum-web-components/theme
npm install \
  @spectrum-web-components/button \
  @spectrum-web-components/textfield \
  @spectrum-web-components/checkbox \
  @spectrum-web-components/picker \
  @spectrum-web-components/toast \
  @spectrum-web-components/dialog \
  @spectrum-web-components/overlay
```

Each package follows the pattern `@spectrum-web-components/<component-name>`.

> **Do not use `@spectrum-web-components/bundle` in production.** It imports every SWC component and will bloat your build.

## 3. TypeScript configuration

```json
{
  "compilerOptions": {
    "target": "ES2021",
    "useDefineForClassFields": false,
    "lib": ["ES2021", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "experimentalDecorators": true,
    "strict": true
  },
  "include": ["src"]
}
```

**Why `useDefineForClassFields: false`?** Lit's reactive property descriptors need `Object.assign`-style initialization, not `Object.defineProperty`.

**Why `experimentalDecorators: true`?** Lit's `@property`, `@state`, `@query` decorators use the experimental decorator syntax.

## 4. Entry point: `src/main.ts`

```typescript
import '@spectrum-web-components/theme/sp-theme.js';
import '@spectrum-web-components/theme/spectrum-two/theme-light.js';
import '@spectrum-web-components/theme/spectrum-two/theme-dark.js';
import '@spectrum-web-components/theme/spectrum-two/scale-medium.js';
import './app-root.js';
```

> **Note the `.js` extension on all SWC imports.** SWC packages ship ES modules and require explicit extensions. Vite resolves `.js` to `.ts` during development.

## 5. `index.html` — wrapping with `sp-theme`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>My SWC App</title>
    <style>
      body { margin: 0; padding: 0; }
      sp-theme { display: block; min-height: 100vh; }
    </style>
  </head>
  <body>
    <sp-theme system="spectrum-two" color="light" scale="medium">
      <app-root></app-root>
    </sp-theme>
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
```

## 6. First Lit component

```typescript
import { LitElement, html, css } from 'lit';
import { customElement, state } from 'lit/decorators.js';
import '@spectrum-web-components/button/sp-button.js';
import '@spectrum-web-components/textfield/sp-textfield.js';

@customElement('app-root')
export class AppRoot extends LitElement {
  static styles = css`
    :host {
      display: block;
      padding: var(--spectrum-spacing-400);
    }
    .row {
      display: flex;
      gap: var(--spectrum-spacing-300);
      align-items: flex-end;
    }
  `;

  @state() private _name = '';
  @state() private _greeting = '';

  private _handleInput(e: Event): void {
    this._name = (e.target as HTMLInputElement & { value: string }).value;
  }

  private _handleGreet(): void {
    this._greeting = this._name ? `Hello, ${this._name}!` : 'Please enter your name.';
  }

  render() {
    return html`
      <h1>My SWC App</h1>
      <div class="row">
        <sp-textfield label="Your name" placeholder="Ada Lovelace"
          .value=${this._name} @input=${this._handleInput}></sp-textfield>
        <sp-button variant="accent" @click=${this._handleGreet}>Greet</sp-button>
      </div>
      ${this._greeting ? html`<p>${this._greeting}</p>` : ''}
    `;
  }
}
```

## Gotchas

- **Forgot theme fragment imports.** If components look unstyled, you likely omitted `theme-light.js` / `scale-medium.js`.
- **Missing `.js` extension.** SWC requires explicit `.js` extensions on imports.
- **`useDefineForClassFields: true`** breaks Lit reactive properties.
- **Component not defined.** If `<sp-button>` renders as plain HTML, the import wasn't executed.
