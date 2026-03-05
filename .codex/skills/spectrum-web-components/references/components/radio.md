# sp-radio / sp-radio-group

**Package:** `@spectrum-web-components/radio`
**Import:** `import '@spectrum-web-components/radio/sp-radio.js';` and `import '@spectrum-web-components/radio/sp-radio-group.js';`

## Patterns

```html
<sp-radio-group label="Size" @change=${(e: Event) => {
  this._size = (e.target as RadioGroup).selected;
}}>
  <sp-radio value="s">Small</sp-radio>
  <sp-radio value="m">Medium</sp-radio>
  <sp-radio value="l">Large</sp-radio>
</sp-radio-group>

<!-- Horizontal -->
<sp-radio-group label="View" horizontal>
  <sp-radio value="grid">Grid</sp-radio>
  <sp-radio value="list">List</sp-radio>
</sp-radio-group>
```

## Key attributes (radio-group)

| Attribute | Type | Notes |
|-----------|------|-------|
| `label` | string | Accessible group label |
| `selected` | string | Currently selected value |
| `horizontal` | boolean | Horizontal layout |

## Event

Listen for `change` on `sp-radio-group`, read `.selected`.
