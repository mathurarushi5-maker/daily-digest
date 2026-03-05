# Component Patterns — SWC in Lit

## Waiting for SWC elements to be ready

SWC components have their own async render cycle. Use `await element.updateComplete` before calling methods:

```typescript
async firstUpdated(): Promise<void> {
  await this._textfield.updateComplete;
  this._textfield.focus();
}
```

## Overlay patterns

### Declarative overlay (recommended for most cases)

```typescript
render() {
  return html`
    <overlay-trigger placement="bottom" type="click">
      <sp-button slot="trigger">Options</sp-button>
      <sp-popover slot="click-content" tip>
        <sp-menu>
          <sp-menu-item @click=${this._duplicate}>Duplicate</sp-menu-item>
          <sp-menu-item @click=${this._delete}>Delete</sp-menu-item>
        </sp-menu>
      </sp-popover>
    </overlay-trigger>
  `;
}
```

### Controlled overlay (imperative open/close)

Two constraints:
1. **Shadow DOM:** `sp-overlay` dispatches `slottable-request` (non-composed). Place in light DOM.
2. **Three layers required:** `sp-overlay` -> `sp-dialog-base` (with `underlay`) -> `sp-dialog`

## Dynamic lists with `repeat()`

```typescript
import { repeat } from 'lit/directives/repeat.js';

render() {
  return html`
    <sp-picker label="Pattern" @change=${this._handleSelect}>
      ${repeat(this._patterns, p => p.id,
        p => html`<sp-menu-item value=${p.id}>${p.name}</sp-menu-item>`
      )}
    </sp-picker>
  `;
}
```

## Programmatic toasts

Use a singleton toast manager near the app root:

```typescript
@customElement('toast-manager')
export class ToastManager extends LitElement {
  @state() private _toasts: Array<{ id: string; message: string; variant: string }> = [];

  public show(message: string, variant = 'info', timeout = 4000): void {
    const id = crypto.randomUUID();
    this._toasts = [...this._toasts, { id, message, variant }];
    setTimeout(() => this._dismiss(id), timeout);
  }

  private _dismiss(id: string): void {
    this._toasts = this._toasts.filter(t => t.id !== id);
  }

  render() {
    return html`
      ${repeat(this._toasts, t => t.id, t => html`
        <sp-toast open variant=${t.variant} @close=${() => this._dismiss(t.id)}>
          ${t.message}
        </sp-toast>
      `)}
    `;
  }
}
```

Cross-component triggering via custom event:

```typescript
// Any component:
this.dispatchEvent(new CustomEvent('show-toast', {
  detail: { message: 'Saved!', variant: 'positive' },
  bubbles: true, composed: true,
}));
```

## Extending SWC components

```typescript
import { Card } from '@spectrum-web-components/card';

@customElement('my-card')
export class MyCard extends Card {
  static styles = [
    ...super.styles,  // Keep SWC base styles
    css`:host { cursor: pointer; }`,
  ];
}
```

> Spread `...super.styles` — don't replace it — or you lose all Spectrum styling.

## Icons in templates

```typescript
import '@spectrum-web-components/icons-workflow/icons/sp-icon-checkmark.js';

render() {
  return html`
    <sp-action-button label="Save">
      <sp-icon-checkmark slot="icon"></sp-icon-checkmark>
    </sp-action-button>
  `;
}
```
