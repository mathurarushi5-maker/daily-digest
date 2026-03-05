# sp-tooltip

**Package:** `@spectrum-web-components/tooltip`
**Import:** `import '@spectrum-web-components/tooltip/sp-tooltip.js';`

## Patterns

```html
<overlay-trigger placement="top">
  <sp-action-button slot="trigger" label="Info">
    <sp-icon-info slot="icon"></sp-icon-info>
  </sp-action-button>
  <sp-tooltip slot="hover-content">More information</sp-tooltip>
</overlay-trigger>
```

## Key attributes

| Attribute | Type | Default |
|-----------|------|---------|
| `placement` | `top` \| `bottom` \| `left` \| `right` | `top` |
| `variant` | `info` \| `positive` \| `negative` | `info` |
| `self-managed` | boolean | `false` |
