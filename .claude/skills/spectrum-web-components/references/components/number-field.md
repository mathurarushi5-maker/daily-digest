# sp-number-field

**Package:** `@spectrum-web-components/number-field`
**Element:** `<sp-number-field>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/number-field--docs

## When to use

Numeric input with optional stepper buttons (increment/decrement). Use for quantities, prices, ages, percentages, and any bounded numeric value. Built-in formatting support via `Intl.NumberFormat`.

Use `sp-slider` when users benefit from a visual range control. Use `sp-textfield` for free-form text that happens to be numeric.

See also: [slider.md](./slider.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `value` | number | — | Current value |
| `min` | number | — | Minimum allowed value |
| `max` | number | — | Maximum allowed value |
| `step` | number | `1` | Increment/decrement amount |
| `step-modifier` | number | `10` | Multiplier for Shift+arrow |
| `label` | string | — | Accessible label |
| `disabled` | boolean | `false` | |
| `invalid` | boolean | `false` | |
| `valid` | boolean | `false` | |
| `readonly` | boolean | `false` | |
| `required` | boolean | `false` | |
| `quiet` | boolean | `false` | |
| `hide-stepper` | boolean | `false` | Hide +/- buttons |
| `indeterminate` | boolean | `false` | Shows placeholder instead of value (multiple values selected) |
| `format-options` | `Intl.NumberFormatOptions` | `{}` | Number formatting |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |

## Slots

| Slot | Purpose |
|------|---------|
| `help-text` | Informational text |
| `negative-help-text` | Error message (when `invalid`) |

## Events

| Event | When |
|-------|------|
| `input` | Value changes |
| `change` | User commits value (blur / Enter) |

## Common patterns

### Basic quantity input
```html
<sp-field-label for="qty">Quantity</sp-field-label>
<sp-number-field id="qty" label="Quantity" min="1" max="100" value="1"></sp-number-field>
```

### Currency formatting
```html
<sp-field-label for="price">Price</sp-field-label>
<sp-number-field
  id="price"
  label="Price"
  min="0"
  step="0.01"
  value="9.99"
  format-options='{"style":"currency","currency":"USD"}'
></sp-number-field>
```

### Percentage
```html
<sp-number-field
  label="Discount"
  min="0"
  max="100"
  value="15"
  format-options='{"style":"percent","maximumFractionDigits":0}'
></sp-number-field>
```

### Without stepper buttons
```html
<sp-number-field label="Year" hide-stepper min="1900" max="2099" value="2024"></sp-number-field>
```

### With validation
```html
<sp-field-label for="age" required>Age</sp-field-label>
<sp-number-field id="age" label="Age" min="18" max="120" invalid>
  <sp-help-text slot="negative-help-text">Must be 18 or older.</sp-help-text>
</sp-number-field>
```

## Keyboard navigation

| Key | Action |
|-----|--------|
| **↑ / ↓** | Increment / decrement by `step` |
| **Shift + ↑/↓** | Increment / decrement by `step × stepModifier` |
| **Scroll wheel** | Increment / decrement when focused |
| **Home / End** | Jump to `min` / `max` |

## Accessibility

- Always provide a label via `label` attribute or `sp-field-label`
- `format-options` formats the **displayed** value (e.g., "$9.99") — the underlying `value` is always a plain number
- `indeterminate` communicates "multiple values" to screen readers — useful in multi-select edit panels

## Gotchas

- `format-options` is a JSON string in HTML attributes but an object in JavaScript: `field.formatOptions = { style: 'currency', currency: 'USD' }`
- `step-modifier` is a multiplier for `step`, not an absolute value — Shift+↑ increments by `step * stepModifier`
- `min`/`max` are enforced on commit (blur/Enter) but not on every keystroke — the user can type an out-of-range value and it snaps on commit
- Scroll wheel only works when the field is focused
