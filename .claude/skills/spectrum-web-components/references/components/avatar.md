# sp-avatar

**Package:** `@spectrum-web-components/avatar`
**Element:** `<sp-avatar>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/avatar--docs

## When to use

Display a thumbnail representing a user or organization — navigation headers, comment threads, user lists, profile sections. When no photo is provided via `src`, a generic Spectrum placeholder is shown.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `src` | string | `''` | URL of the avatar image |
| `label` | string | — | Accessible alt text; required unless `is-decorative` |
| `is-decorative` | boolean | `false` | Marks image as decorative (`alt=""`, `aria-hidden` when not linked) |
| `size` | `50` \| `75` \| `100` \| `200` \| `300` \| `400` \| `500` \| `600` \| `700` | `100` | Rendered size in pixels |
| `href` | string | — | Makes avatar a link |
| `target` | `'_blank'` \| `'_self'` \| `'_parent'` \| `'_top'` | — | Link target (requires `href`) |
| `rel` | string | — | Link relationship types |
| `disabled` | boolean | `false` | Prevents focus and interaction |

## Size reference

| `size` | ~px |
|--------|-----|
| 50 | 16px |
| 75 | 18px |
| 100 | 26px |
| 200 | 32px |
| 300 | 40px |
| 400 | 48px |
| 500 | 56px |
| 600 | 64px |
| 700 | 72px |

## Common patterns

### Basic avatar

```html
<sp-avatar label="Jane Smith" src="https://example.com/jane.jpg"></sp-avatar>
```

### Large avatar

```html
<sp-avatar label="Jane Smith" src="jane.jpg" size="400"></sp-avatar>
```

### Linked avatar

```html
<sp-avatar
  label="Go to Jane's profile"
  src="jane.jpg"
  href="/users/jane"
  target="_blank"
  rel="noopener noreferrer"
></sp-avatar>
```

### Decorative (next to a named heading)

```html
<div style="display: flex; align-items: center; gap: 0.5rem;">
  <sp-avatar is-decorative src="jane.jpg"></sp-avatar>
  <h3>Jane Smith</h3>
</div>
```

## Accessibility

- Always provide `label` or `is-decorative` — the component warns in development if neither is set
- If `is-decorative` and `href` are both set without a `label`, the anchor has no accessible name — the component will warn about this
- Rule of thumb: use `label` when the avatar conveys the person's identity; use `is-decorative` when surrounding text already names the person

## Gotchas

- Only the nine numeric size values are valid; invalid values silently fall back to `100`
- Decorative avatars should not be interactive links (`href`) — the component warns about this in development mode
- `sp-avatar` has no slots; all content is driven by `src`
