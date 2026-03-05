# sp-overlay

**Package:** `@spectrum-web-components/overlay`
**Import:** `import '@spectrum-web-components/overlay/sp-overlay.js';`

## When to use

Programmatic overlay management for dialogs, popovers, and trays.

## Key attributes

| Attribute | Type | Notes |
|-----------|------|-------|
| `open` | boolean | Controls visibility |
| `type` | `auto` \| `modal` \| `page` \| `hint` | Overlay behavior |
| `placement` | string | Position |
| `trigger` | string | ID of trigger element |

## Events

| Event | When |
|-------|------|
| `sp-opened` | Overlay opens |
| `sp-closed` | Overlay closes |

## Shadow DOM constraint

`sp-overlay` dispatches `slottable-request` (`bubbles: false, composed: false`). It cannot cross shadow DOM boundaries. Place `sp-overlay` in light DOM, not inside a component's `render()`.

## Three-layer dialog pattern

```html
<sp-overlay ?open=${this._open} type="modal" @sp-closed=${this._onClose}>
  <sp-dialog-base underlay dismissable>
    <sp-dialog size="m">
      <h2 slot="heading">Title</h2>
      <p>Content</p>
      <sp-button slot="button" variant="accent">OK</sp-button>
    </sp-dialog>
  </sp-dialog-base>
</sp-overlay>
```
