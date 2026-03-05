# Picker vs Combobox

Both `sp-picker` and `sp-combobox` let users select a value from a list of options. The key difference is whether the user can also **type a custom value**.

See also: [picker.md](./picker.md), [combobox.md](./combobox.md)

## Quick decision

| Need | Use |
|------|-----|
| Select only from a fixed list | `sp-picker` |
| Type or select (custom values allowed) | `sp-combobox` |
| Large list with filtering but no custom entry | `sp-combobox` with validation |
| Small list (≤7 options), no typing needed | `sp-picker` |
| A value outside the list is valid | `sp-combobox` |

## Comparison

|  | `sp-picker` | `sp-combobox` |
|--|-------------|---------------|
| **User can type** | No | Yes |
| **Custom values** | No | Yes (by default) |
| **Built-in filtering** | No | Yes (as-you-type) |
| **Keyboard nav** | Arrow keys in menu | Arrow keys in list + text editing |
| **ARIA pattern** | `listbox` | `combobox` |
| **Complexity** | Lower | Higher |

## When to use sp-picker

Use when the user **must** choose from a predefined set:
- Country selection
- File format
- Sort order
- Status (Active / Inactive / Pending)

```html
<sp-field-label for="format">Export format</sp-field-label>
<sp-picker id="format" label="Format">
  <sp-menu-item value="png">PNG</sp-menu-item>
  <sp-menu-item value="jpg">JPEG</sp-menu-item>
  <sp-menu-item value="svg">SVG</sp-menu-item>
  <sp-menu-item value="pdf">PDF</sp-menu-item>
</sp-picker>
```

## When to use sp-combobox

Use when the user can type their own value **or** select from suggestions:
- Font family (type a name or pick from a list)
- Tags / categories (create new or reuse existing)
- Search with autocomplete
- City name (common ones listed, but any city is valid)

```html
<sp-field-label for="font">Font family</sp-field-label>
<sp-combobox id="font" label="Font family" value="Arial">
  <sp-menu-item value="Arial">Arial</sp-menu-item>
  <sp-menu-item value="Georgia">Georgia</sp-menu-item>
  <sp-menu-item value="Helvetica">Helvetica</sp-menu-item>
</sp-combobox>
```

## Edge cases

**Large lists where the user should filter but not create new values:**
Use `sp-combobox` and validate on commit — if the typed value doesn't match any option, show an error and reject it.

**Grouped options with section headers:**
Both components support `sp-menu-group` for grouping — prefer `sp-picker` unless filtering is needed.

**Mobile / touch:**
`sp-picker` typically delegates to the native OS picker on mobile, which is more thumb-friendly. `sp-combobox` shows a text field + popover, which may be harder to use on touch.
