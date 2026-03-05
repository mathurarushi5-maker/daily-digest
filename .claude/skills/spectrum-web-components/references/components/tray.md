# sp-tray

**Package:** `@spectrum-web-components/tray`
**Element:** `<sp-tray>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/tray--docs

## When to use

A bottom-sheet style overlay that slides up from the bottom of the screen — primarily for **mobile/touch contexts**. On desktop, prefer `sp-popover` or `sp-dialog`. On mobile, `sp-picker` automatically uses a tray.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `open` | boolean | `false` | Managed by overlay system |
| `has-keyboard-dismiss-button` | boolean | `false` | Suppress auto-rendered hidden dismiss button (for iOS VoiceOver) |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Dialog, text, forms, or any HTML content |

## Events

| Event | When |
|-------|------|
| `close` | Tray closes |

## Common patterns

### Basic tray (must be wrapped in overlay-trigger type="modal")
```html
<overlay-trigger type="modal">
  <sp-button slot="trigger">Open menu</sp-button>
  <sp-tray slot="click-content">
    <sp-dialog size="s" dismissable>
      <h2 slot="heading">Options</h2>
      <sp-menu label="Actions">
        <sp-menu-item value="share">Share</sp-menu-item>
        <sp-menu-item value="edit">Edit</sp-menu-item>
        <sp-menu-item value="delete">Delete</sp-menu-item>
      </sp-menu>
    </sp-dialog>
  </sp-tray>
</overlay-trigger>
```

### Tray with a form
```html
<overlay-trigger type="modal">
  <sp-button slot="trigger">Add item</sp-button>
  <sp-tray slot="click-content">
    <sp-dialog dismissable>
      <h2 slot="heading">New item</h2>
      <sp-textfield label="Name"></sp-textfield>
      <sp-button slot="button" variant="accent">Add</sp-button>
    </sp-dialog>
  </sp-tray>
</overlay-trigger>
```

## Accessibility

- `sp-tray` must be opened with `overlay-trigger type="modal"` — this provides the focus trap and backdrop
- When no dismiss button is detected inside the tray, `sp-tray` renders visually hidden dismiss helpers for iOS VoiceOver
- Set `has-keyboard-dismiss-button` to `true` when your content already has a visible close button, so duplicate hidden helpers aren't added
- WCAG-compliant content is required — ensure all interactive elements within the tray are keyboard accessible

## Gotchas

- Always pair `sp-tray` with `type="modal"` on the `overlay-trigger` — using `type="auto"` won't give you the backdrop or correct mobile behavior
- `sp-picker` uses a tray automatically on mobile — you don't need to build this yourself for pickers
- `sp-dialog` inside the tray handles the heading, body, and button slots — the tray itself is just a container
