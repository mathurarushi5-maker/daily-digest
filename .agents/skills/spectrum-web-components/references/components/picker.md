# sp-picker

**Package:** `@spectrum-web-components/picker`
**Import:** `import '@spectrum-web-components/picker/sp-picker.js';`

## When to use

Dropdown selection from a list. For searchable selection use `sp-combobox`.

## Key attributes

| Attribute | Type | Default |
|-----------|------|---------|
| `label` | string | Required |
| `value` | string | Selected value |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` |
| `quiet` | boolean | `false` |
| `disabled` | boolean | `false` |
| `invalid` | boolean | `false` |
| `pending` | boolean | `false` |
| `placeholder` | string | — |

## Patterns

```html
<sp-picker label="Format" @change=${(e: Event) => {
  this._format = (e.target as Picker).value;
}}>
  <sp-menu-item value="png">PNG</sp-menu-item>
  <sp-menu-item value="jpg">JPEG</sp-menu-item>
  <sp-menu-item value="svg">SVG</sp-menu-item>
</sp-picker>

<!-- With repeat() for dynamic items -->
<sp-picker label="Font" ?pending=${this._loading}>
  ${repeat(this._fonts, f => f.id,
    f => html`<sp-menu-item value=${f.id}>${f.name}</sp-menu-item>`
  )}
</sp-picker>
```

## Event

Listen for `change`, read `.value` from picker.
