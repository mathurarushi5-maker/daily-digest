# sp-dialog

**Package:** `@spectrum-web-components/dialog`
**Import:** `import '@spectrum-web-components/dialog/sp-dialog.js';`

## When to use

General-purpose modal overlay for forms, confirmations, media previews. For simple alert/confirmation, prefer `sp-alert-dialog`.

**IMPORTANT:** Read dialog-in-overlay.md for the three-layer pattern. `sp-dialog` does NOT manage its own open/close, centering, or backdrop.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `dismissable` | boolean | `false` | Shows close button |
| `size` | `s` \| `m` \| `l` | `m` | |
| `no-divider` | boolean | `false` | Removes heading divider |
| `mode` | `fullscreen` \| `fullscreenTakeover` | — | Full-screen variants |

## Slots

| Slot | Purpose |
|------|---------|
| `heading` | Dialog title (use `<h2>`) |
| `hero` | Hero image |
| *(default)* | Body content |
| `footer` | Below body |
| `button` | Action buttons |

## Patterns

```html
<!-- Via overlay-trigger -->
<overlay-trigger type="modal" receives-focus="auto">
  <sp-button slot="trigger">Edit</sp-button>
  <sp-dialog slot="click-content" dismissable size="m">
    <h2 slot="heading">Edit profile</h2>
    <sp-textfield label="Name" value="Ada"></sp-textfield>
    <sp-button slot="button" variant="secondary" treatment="outline">Cancel</sp-button>
    <sp-button slot="button" variant="accent">Save</sp-button>
  </sp-dialog>
</overlay-trigger>

<!-- Programmatic (three-layer) -->
<sp-overlay ?open=${this._open} type="modal" @sp-closed=${this._onClose}>
  <sp-dialog-base underlay dismissable>
    <sp-dialog size="s">
      <h2 slot="heading">Confirm</h2>
      <p>Are you sure?</p>
      <sp-button slot="button" variant="accent">OK</sp-button>
    </sp-dialog>
  </sp-dialog-base>
</sp-overlay>
```

## Gotchas

- Without `sp-dialog-base underlay`, there's no backdrop or centering
- `sp-overlay` must be in light DOM (shadow DOM constraint)
- Button order: Cancel first, primary last
- `fullscreenTakeover` ignores `dismissable`
