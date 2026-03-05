# sp-checkbox

**Package:** `@spectrum-web-components/checkbox`
**Import:** `import '@spectrum-web-components/checkbox/sp-checkbox.js';`

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `checked` | boolean | `false` | |
| `indeterminate` | boolean | `false` | Mixed state |
| `disabled` | boolean | `false` | |
| `invalid` | boolean | `false` | Error styling |
| `emphasized` | boolean | `false` | Filled accent style |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |

## Patterns

```html
<sp-checkbox @change=${(e: Event) => {
  this._accepted = (e.target as Checkbox).checked;
}}>
  I accept the terms
</sp-checkbox>

<!-- Indeterminate (select all) -->
<sp-checkbox ?indeterminate=${this._someSelected} ?checked=${this._allSelected}
  @change=${this._handleSelectAll}>
  Select all
</sp-checkbox>
```

## Event

Listen for `change`, read `.checked` from `e.target`.
