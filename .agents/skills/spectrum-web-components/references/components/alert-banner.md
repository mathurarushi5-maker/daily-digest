# sp-alert-banner

**Package:** `@spectrum-web-components/alert-banner`
**Element:** `<sp-alert-banner>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/alert-banner--docs

## When to use

A persistent, full-width notification banner for page- or application-level messages — system outages, important announcements, session warnings. Unlike `sp-toast`, alert banners are persistent and anchored in the layout.

Use `sp-toast` for transient, action-result feedback. Use `sp-alert-dialog` to block workflow for critical decisions.

See also: [toast.md](./toast.md), [alert-dialog.md](./alert-dialog.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `open` | boolean | `false` | Controls visibility |
| `variant` | `negative` \| `info` | `info` | Semantic color |
| `dismissible` | boolean | `false` | Shows a close button |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Message content |
| `action` | Contextual action button(s) |

## Events

| Event | When |
|-------|------|
| `close` | Banner dismissed (cancelable) |

## Common patterns

### Informational banner
```html
<sp-alert-banner open variant="info">
  Scheduled maintenance on Saturday, Mar 8 from 2–4 AM UTC.
</sp-alert-banner>
```

### Error/negative banner
```html
<sp-alert-banner open variant="negative">
  Your session has expired. Please save your work and sign in again.
</sp-alert-banner>
```

### Dismissible banner
```html
<sp-alert-banner open dismissible variant="info">
  A new version is available.
</sp-alert-banner>
```

### With action
```html
<sp-alert-banner open variant="info" dismissible>
  Your free trial ends in 3 days.
  <sp-button slot="action" variant="secondary" treatment="outline" static-color="black" size="s">
    Upgrade now
  </sp-button>
</sp-alert-banner>
```

### Controlled dismiss
```js
banner.addEventListener('close', (e) => {
  // Optionally prevent close: e.preventDefault()
  localStorage.setItem('banner-dismissed', 'true');
});
```

## Accessibility

- Renders with `role="alert"` — screen readers announce it when it appears
- Wrap in a `role="region"` with `aria-label` if the banner has landmark significance
- `close` event is cancelable — use `event.preventDefault()` to block dismissal if needed
- Action button text should describe the action, not just "Click here"

## Gotchas

- `sp-alert-banner` takes up layout space (it's not floating) — place it at the top of your page or section
- `dismissible` shows the close button but doesn't hide the banner automatically — listen to the `close` event and set `open = false`
- Unlike `sp-toast`, there's no `timeout` — banners stay until explicitly dismissed
