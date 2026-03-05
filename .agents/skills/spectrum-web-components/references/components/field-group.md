# sp-field-group

**Package:** `@spectrum-web-components/field-group`
**Element:** `<sp-field-group>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/field-group--docs

## When to use

Groups multiple form controls (typically checkboxes or radios) under a shared label with optional help/error text. The semantic equivalent of `<fieldset>` + `<legend>` for SWC form controls.

See also: [checkbox.md](./checkbox.md), [radio-group.md](./radio-group.md), [field-label.md](./field-label.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `horizontal` | boolean | `false` | Lay out controls in a row |
| `vertical` | boolean | `false` | Explicitly stack vertically (default behavior) |
| `invalid` | boolean | `false` | Error state for the whole group |
| `label` | string | `''` | Accessible label (if not using `sp-field-label`) |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Form controls (checkboxes, etc.) |
| `help-text` | Informational text |
| `negative-help-text` | Error message (shown when `invalid`) |

## Common patterns

### Checkbox group (vertical, default)
```html
<sp-field-label for="prefs">Email preferences</sp-field-label>
<sp-field-group id="prefs">
  <sp-checkbox value="weekly">Weekly newsletter</sp-checkbox>
  <sp-checkbox value="updates">Product updates</sp-checkbox>
  <sp-checkbox value="tips">Tips and tricks</sp-checkbox>
  <sp-help-text slot="help-text">We'll never share your email.</sp-help-text>
</sp-field-group>
```

### Horizontal layout
```html
<sp-field-label for="sizes">Available sizes</sp-field-label>
<sp-field-group id="sizes" horizontal>
  <sp-checkbox value="s">S</sp-checkbox>
  <sp-checkbox value="m" checked>M</sp-checkbox>
  <sp-checkbox value="l">L</sp-checkbox>
  <sp-checkbox value="xl">XL</sp-checkbox>
</sp-field-group>
```

### Invalid state with error message
```html
<sp-field-label for="terms" required>Terms</sp-field-label>
<sp-field-group id="terms" invalid>
  <sp-checkbox value="agree" invalid>I agree to the terms of service</sp-checkbox>
  <sp-help-text slot="negative-help-text">You must agree to continue.</sp-help-text>
</sp-field-group>
```

### Using label attribute instead of sp-field-label
```html
<sp-field-group label="Notification channels" horizontal>
  <sp-checkbox value="email">Email</sp-checkbox>
  <sp-checkbox value="sms">SMS</sp-checkbox>
  <sp-checkbox value="push">Push</sp-checkbox>
</sp-field-group>
```

## Accessibility

- `sp-field-group` must have a label — either via a paired `sp-field-label for="..."` or the `label` attribute
- `invalid` on the group should be accompanied by content in the `negative-help-text` slot
- The group provides `role="group"` semantics, equivalent to `<fieldset>`

## Gotchas

- `sp-field-group` is for grouping checkboxes (or other controls); for radio buttons, use `sp-radio-group` — it provides the correct `role="radiogroup"` semantics
- `horizontal` and `vertical` are layout-only; they don't affect semantics or keyboard behavior
- The `negative-help-text` slot is only shown when `invalid` is set on the group
