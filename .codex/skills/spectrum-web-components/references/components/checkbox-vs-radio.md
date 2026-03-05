# Checkbox vs Radio

> When should you use `sp-checkbox` vs `sp-radio` / `sp-radio-group`?

Both let users make selections from a list, but they differ in whether choices are **independent** or **mutually exclusive**.

## Decision guide

**Use `sp-checkbox` when:**
- The user can select **zero, one, or many** options independently
- Each option is a separate binary choice

**Use `sp-radio` when:**
- The user must choose **exactly one** option from a set
- Selecting one option deselects the others

## Quick reference

| | `sp-checkbox` | `sp-radio` |
|--|--------------|------------|
| Selection | Any number | Exactly one |
| Deselects others | No | Yes |
| Can be unselected | Yes (uncheck it) | Only by selecting another |
| Required grouping | `sp-field-group` (optional) | `sp-radio-group` (required) |
| Indeterminate state | ✅ Yes | ❌ No |

## Examples

### Checkboxes — multiple independent choices
```html
<!-- User can pick any combination -->
<sp-field-group>
  <sp-field-label>Dietary preferences</sp-field-label>
  <sp-checkbox value="veg">Vegetarian</sp-checkbox>
  <sp-checkbox value="vegan">Vegan</sp-checkbox>
  <sp-checkbox value="gf">Gluten-free</sp-checkbox>
</sp-field-group>
```

### Radios — mutually exclusive choice
```html
<!-- User picks exactly one -->
<sp-field-label for="delivery">Delivery method</sp-field-label>
<sp-radio-group id="delivery" selected="standard">
  <sp-radio value="standard">Standard (5–7 days)</sp-radio>
  <sp-radio value="express">Express (2–3 days)</sp-radio>
  <sp-radio value="overnight">Overnight</sp-radio>
</sp-radio-group>
```

## Edge cases

- **"Select your interests" (multi)** → checkboxes
- **"Select your plan" (one plan at a time)** → radios
- **"I agree to terms A, B, and C" (each independently)** → checkboxes
- **"Sort by: Name / Date / Size"** → radios (or `sp-picker` if space is tight)
- **More than ~5 mutually exclusive options** → consider `sp-picker` instead of radios
