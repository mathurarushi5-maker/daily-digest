# sp-popover

**Package:** `@spectrum-web-components/popover`
**Import:** `import '@spectrum-web-components/popover/sp-popover.js';`

## When to use

Overlay content container, positioned relative to a trigger. Usually used with `overlay-trigger`.

## Patterns

```html
<overlay-trigger placement="bottom" type="click">
  <sp-button slot="trigger">Show info</sp-button>
  <sp-popover slot="click-content" tip>
    <p>Additional information here.</p>
  </sp-popover>
</overlay-trigger>
```

## Key attributes

| Attribute | Type | Notes |
|-----------|------|-------|
| `tip` | boolean | Shows directional arrow |
| `placement` | string | Position relative to trigger |
| `open` | boolean | Visibility state |
