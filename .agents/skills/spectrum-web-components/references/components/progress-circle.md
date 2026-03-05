# sp-progress-circle

**Package:** `@spectrum-web-components/progress-circle`
**Element:** `<sp-progress-circle>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/progress-circle--docs

## When to use

A compact circular progress indicator. Use instead of `sp-progress-bar` when space is constrained — e.g., inline in a button, inside a table cell, or overlaid on an image.

See also: [progress-bar.md](./progress-bar.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `progress` | number | `0` | Completion percentage (0–100) |
| `label` | string | `''` | **Required** — accessible name (not visible) |
| `indeterminate` | boolean | `false` | Spinning animation for unknown duration |
| `size` | `s` \| `m` \| `l` | `m` | |
| `static-color` | `white` \| `black` | — | For colored backgrounds |

## Common patterns

### Indeterminate (loading spinner)
```html
<sp-progress-circle label="Loading content" indeterminate></sp-progress-circle>
```

### Determinate (known progress)
```html
<sp-progress-circle label="Upload progress" progress="75"></sp-progress-circle>
```

### Small inline spinner
```html
<sp-progress-circle size="s" label="Saving" indeterminate></sp-progress-circle>
```

### Overlaid on an image (centered)
```html
<div style="position: relative; display: inline-block;">
  <img src="preview.jpg" alt="Preview" style="opacity: 0.5;" />
  <sp-progress-circle
    label="Loading preview"
    indeterminate
    style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%);">
  </sp-progress-circle>
</div>
```

### Inside a button (pending state)
```html
<!-- Prefer sp-button's built-in pending attribute for buttons -->
<sp-button pending>Saving…</sp-button>
```

## Accessibility

- Renders with `role="progressbar"`
- `label` is the accessible name — **always required**, even though it's not visually displayed
- For indeterminate, `aria-valuenow` is omitted; for determinate, it reflects `progress`
- `aria-valuemin="0"` and `aria-valuemax="100"` are set automatically

## Gotchas

- `label` is **not visible** — it's purely for screen readers. If you need a visible label, render it separately alongside the circle
- Sizes are limited to `s`, `m`, `l` — there's no `xl` unlike most other components
- For button loading states, prefer `sp-button`'s built-in `pending` attribute rather than placing a `sp-progress-circle` inside a button manually
