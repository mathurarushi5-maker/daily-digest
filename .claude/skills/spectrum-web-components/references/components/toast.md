# sp-toast

**Package:** `@spectrum-web-components/toast`
**Import:** `import '@spectrum-web-components/toast/sp-toast.js';`

## When to use

Transient, non-blocking notifications. For persistent messages use `sp-alert-banner`.

## Key attributes

| Attribute | Type | Default |
|-----------|------|---------|
| `open` | boolean | `false` |
| `variant` | `info` \| `positive` \| `negative` \| `error` \| `warning` | `info` |
| `timeout` | number | — |

## Patterns

```html
<sp-toast open variant="positive">File saved successfully.</sp-toast>
<sp-toast open variant="negative">Upload failed. Try again.</sp-toast>
```

See component-patterns guide for a toast manager pattern.
