# sp-field-label

**Package:** `@spectrum-web-components/field-label`
**Element:** `<sp-field-label>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/field-label--docs

## When to use

The visible label for a form control. Pair with every input, picker, combobox, radio group, or field group. Using `sp-field-label` over the `label` attribute on the input itself gives you more layout flexibility (side-aligned labels, required indicators) and consistent Spectrum styling.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `for` | string | `''` | ID of the associated control — **required** for label association |
| `required` | boolean | `false` | Shows required indicator (asterisk) |
| `disabled` | boolean | `false` | Dimmed appearance |
| `side-aligned` | `start` \| `end` | — | Inline label (to the left or right of the field) |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | Should match associated control's size |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Label text |

## Common patterns

### Standard top label
```html
<sp-field-label for="email">Email address</sp-field-label>
<sp-textfield id="email" type="email" autocomplete="email"></sp-textfield>
```

### Required field
```html
<sp-field-label for="name" required>Full name</sp-field-label>
<sp-textfield id="name" required></sp-textfield>
```

### Disabled label (matches disabled input)
```html
<sp-field-label for="promo" disabled>Promo code</sp-field-label>
<sp-textfield id="promo" disabled></sp-textfield>
```

### Side-aligned label
```html
<div style="display: flex; align-items: center; gap: 0.5rem;">
  <sp-field-label for="qty" side-aligned="start">Quantity</sp-field-label>
  <sp-number-field id="qty" min="1" value="1"></sp-number-field>
</div>
```

### Labeling a picker
```html
<sp-field-label for="country" required>Country</sp-field-label>
<sp-picker id="country" label="Select country">
  <sp-menu-item value="us">United States</sp-menu-item>
  <sp-menu-item value="ca">Canada</sp-menu-item>
</sp-picker>
```

### Labeling a radio group
```html
<sp-field-label for="plan">Billing period</sp-field-label>
<sp-radio-group id="plan" selected="monthly">
  <sp-radio value="monthly">Monthly</sp-radio>
  <sp-radio value="annual">Annual</sp-radio>
</sp-radio-group>
```

## Accessibility

- `for` must match the `id` of the associated control — this creates the programmatic `aria-labelledby` relationship
- Required fields: the asterisk is visible but also `required` should be set on the control itself for form validation
- Label text: Adobe UX guidelines — 1–3 words, sentence case, no colon at the end
- `disabled` on the label is purely visual; set `disabled` on the control for actual behavior

## Gotchas

- If you use both `sp-field-label for="..."` and the `label` attribute on the control, the `sp-field-label` takes precedence for screen readers
- `size` should match the control — mismatched sizes look inconsistent
- `side-aligned` requires manual layout (flexbox/grid) — `sp-field-label` doesn't create the row layout automatically
