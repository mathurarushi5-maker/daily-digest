# Dialog in Overlay — Three-Layer Pattern

## The problem

`sp-dialog` does NOT manage open/close state, centering, or backdrop. You need three layers.

## The three layers

1. **`sp-overlay`** — manages visibility and focus trapping
2. **`sp-dialog-base`** — provides backdrop (underlay) and centering
3. **`sp-dialog`** — the visual dialog shell

## Shadow DOM constraint

`sp-overlay` dispatches `slottable-request` with `bubbles: false, composed: false`. This event cannot cross shadow DOM boundaries. Therefore, `sp-overlay` must be placed in light DOM (e.g., rendered into a container in `index.html`), not inside a component's `render()`.

## Declarative pattern (recommended for simple cases)

```html
<overlay-trigger type="modal" receives-focus="auto">
  <sp-button slot="trigger">Open</sp-button>
  <sp-dialog slot="click-content" dismissable size="m">
    <h2 slot="heading">Title</h2>
    <p>Content</p>
    <sp-button slot="button" variant="accent">OK</sp-button>
  </sp-dialog>
</overlay-trigger>
```

## Programmatic pattern (controlled open/close)

```typescript
// In app shell, render overlay into a light DOM container (e.g., <div id="dialogs"> in index.html):
import { render, html } from 'lit';

function showDeleteDialog(container: HTMLElement, onConfirm: () => void, onCancel: () => void) {
  render(html`
    <sp-overlay open type="modal" @sp-closed=${onCancel}>
      <sp-dialog-base underlay dismissable>
        <sp-dialog size="s">
          <h2 slot="heading">Delete?</h2>
          <p>This cannot be undone.</p>
          <sp-button slot="button" variant="secondary" treatment="outline"
            @click=${onCancel}>Cancel</sp-button>
          <sp-button slot="button" variant="negative"
            @click=${onConfirm}>Delete</sp-button>
        </sp-dialog>
      </sp-dialog-base>
    </sp-overlay>
  `, container);
}
```

## Common mistakes

- Placing `sp-dialog` directly in `sp-overlay` without `sp-dialog-base` — no backdrop, no centering
- Rendering `sp-overlay` inside shadow DOM — `slottable-request` won't cross the boundary
- Forgetting `underlay` on `sp-dialog-base` — no backdrop
