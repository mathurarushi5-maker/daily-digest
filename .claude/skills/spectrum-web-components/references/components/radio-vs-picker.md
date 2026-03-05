# Radio vs Picker

> When should you use `sp-radio-group` vs `sp-picker` for single-value selection?

Both enforce "pick exactly one" selection, but they differ in visibility, space usage, and the number of options they suit.

## Decision guide

**Use `sp-radio-group` when:**
- There are **2–5 options**
- All options should be **visible at once** (no scrolling/clicking to reveal)
- The user benefits from comparing all options before choosing
- You have enough screen space

**Use `sp-picker` when:**
- There are **more than ~5 options**
- Screen space is limited
- The options are secondary/infrequent and don't need to be always visible
- Options may be dynamically loaded

## Quick reference

| | `sp-radio-group` | `sp-picker` |
|--|-----------------|-------------|
| Options visible | Always | Hidden until opened |
| Space usage | More (all options shown) | Compact (one line) |
| Ideal option count | 2–5 | 5+ |
| Dynamic/async options | Awkward | Natural (`pending` state) |
| Keyboard shortcut | Arrow keys within group | Type to filter (if combobox) |

## Examples

### Radios — small set, visible comparison
```html
<!-- 3 options, user benefits from seeing all at once -->
<sp-field-label for="theme">Color theme</sp-field-label>
<sp-radio-group id="theme" selected="light">
  <sp-radio value="light">Light</sp-radio>
  <sp-radio value="dark">Dark</sp-radio>
  <sp-radio value="system">System default</sp-radio>
</sp-radio-group>
```

### Picker — larger set or space-constrained
```html
<!-- 50+ countries — radios would be unusable -->
<sp-field-label for="country">Country</sp-field-label>
<sp-picker id="country" label="Select a country">
  <sp-menu-item value="us">United States</sp-menu-item>
  <sp-menu-item value="ca">Canada</sp-menu-item>
  <!-- ... many more ... -->
</sp-picker>
```

## Edge cases

- **Sorting (3 options, in a toolbar)** → radios or `sp-action-menu` with `selects="single"`
- **Timezone selection (100+ options)** → picker (consider `sp-combobox` for searchability)
- **"Yes / No" confirmation** → radios (or `sp-alert-dialog` if it blocks a workflow)
- **Font family selector** → picker (large option set with previews)
