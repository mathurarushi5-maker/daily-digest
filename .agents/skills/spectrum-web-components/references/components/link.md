# sp-link

**Package:** `@spectrum-web-components/link`
**Element:** `<sp-link>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/link--docs

## When to use

Navigate users to a different location — inline within body text or as a standalone call-to-action. Use `sp-link` for navigation; use `sp-button` for actions that modify data. When a navigation action needs a button's visual weight, use `sp-button` with the appropriate `href`.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `href` | string | — | Destination URL — required for link semantics |
| `target` | `'_blank'` \| `'_self'` \| `'_parent'` \| `'_top'` | — | Browser context |
| `download` | string | — | Triggers file download; value is the suggested filename |
| `rel` | string | — | Link relationship types |
| `variant` | `'secondary'` \| `undefined` | — | `secondary` matches surrounding text color; default is Spectrum blue |
| `quiet` | boolean | `false` | Removes the underline — use only when context makes link affordance clear |
| `static-color` | `'black'` \| `'white'` | — | Fixed color for use on colored/photographic backgrounds |
| `disabled` | boolean | `false` | Non-interactive; suppresses click propagation |
| `label` | string | — | `aria-label` override when visible text isn't descriptive enough |

## Common patterns

### Inline link (default)

```html
<p>See the <sp-link href="/docs">documentation</sp-link> for details.</p>
```

### Secondary variant

```html
<p>Read our <sp-link variant="secondary" href="/about">about page</sp-link>.</p>
```

### New tab with security rel

```html
<sp-link href="https://external.example.com" target="_blank" rel="noopener noreferrer">
  External site
</sp-link>
```

### Download link

```html
<sp-link download="report.pdf" href="/files/report.pdf">Download report</sp-link>
```

### On a colored background

```html
<div style="background: #0f797d; padding: 12px; color: #f0f0f0;">
  Visit our <sp-link static-color="white" href="/site">website</sp-link>.
</div>
```

### Quiet (no underline)

```html
<sp-link quiet href="/settings">Settings</sp-link>
```

## Accessibility

- Link text must clearly identify the destination — avoid "click here" or "read more"
- Use `label` to provide more descriptive `aria-label` when visible text is too short (e.g., multiple "Read more" links on a page)
- Always include `rel="noopener noreferrer"` with `target="_blank"` to prevent tab-napping
- Avoid `quiet` for critical navigation — the underline is an important affordance for users who cannot distinguish color

## Gotchas

- `disabled` does not set `aria-disabled` — the element simply becomes non-focusable; screen readers may not announce it as disabled
- Without `href`, the element renders as styled text with no link semantics
- `quiet` links had a broken Safari focus indicator before v1.8.0
