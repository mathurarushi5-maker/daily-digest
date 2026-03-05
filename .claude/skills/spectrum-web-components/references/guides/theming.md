# Theming — SWC in Lit

## Dynamic theme switching

```typescript
@customElement('app-root')
export class AppRoot extends LitElement {
  @state() private _color: 'light' | 'dark' = 'light';

  render() {
    return html`
      <sp-theme system="spectrum-two" color=${this._color} scale="medium">
        <sp-switch @change=${(e: Event) => {
          this._color = (e.target as Switch).checked ? 'dark' : 'light';
        }}>Dark mode</sp-switch>
        <slot></slot>
      </sp-theme>
    `;
  }
}
```

Import both color fragments so switching doesn't require a network fetch:

```typescript
import '@spectrum-web-components/theme/spectrum-two/theme-light.js';
import '@spectrum-web-components/theme/spectrum-two/theme-dark.js';
```

### Detecting OS preference

```typescript
function getInitialColor(): 'light' | 'dark' {
  const saved = localStorage.getItem('color-theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
```

## `sp-theme` attributes

| Attribute | Values | Notes |
|-----------|--------|-------|
| `system` | `spectrum-two` | Always use for new projects |
| `color` | `light` \| `dark` | |
| `scale` | `medium` \| `large` | `large` = 44px touch targets |
| `dir` | `ltr` \| `rtl` | Inherits from document if unset |

## Scoped theme overrides

Nest a second `<sp-theme>` to override for a sub-tree:

```typescript
render() {
  return html`
    <sp-theme system="spectrum-two" color="dark">
      <nav class="toolbar"><slot></slot></nav>
    </sp-theme>
  `;
}
```

Don't put `<sp-theme>` in every component — only where you need a different color/scale.

## CSS token overrides

```css
/* Per-component override */
:host {
  --spectrum-button-border-radius: 2px;
}
```

```typescript
/* App-wide override */
import { Theme } from '@spectrum-web-components/theme';

Theme.registerThemeFragment('app-overrides', 'app', css`
  :host { --spectrum-button-border-radius: 2px; }
`);
```
