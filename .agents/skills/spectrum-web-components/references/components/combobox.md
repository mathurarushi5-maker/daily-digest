# sp-combobox

**Package:** `@spectrum-web-components/combobox`
**Element:** `<sp-combobox>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/combobox--docs

## When to use

A text input combined with a dropdown list of suggestions. Use when users need to either type a value freely **or** select from a predefined list. Also appropriate when there are too many options for `sp-picker` but users benefit from suggestions.

Use `sp-picker` when only predefined values are valid. Use `sp-textfield` when there are no suggestions.

See also: [picker.md](./picker.md), [textfield.md](./textfield.md), [picker-vs-combobox.md](./picker-vs-combobox.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `label` | string | — | Accessible label |
| `value` | string | — | Current value |
| `placeholder` | string | — | Hint text |
| `autocomplete` | `none` \| `list` | `none` | Filter behavior: `list` filters options as user types |
| `disabled` | boolean | `false` | |
| `invalid` | boolean | `false` | |
| `readonly` | boolean | `false` | |
| `required` | boolean | `false` | |
| `pending` | boolean | `false` | Loading state for async options |
| `pending-label` | string | `'Pending'` | Screen reader label for pending |
| `quiet` | boolean | `false` | |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `open` | boolean | `false` | Controls dropdown visibility |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | `sp-menu-item` elements |
| `help-text` | Informational text |
| `negative-help-text` | Error message (when `invalid`) |
| `tooltip` | Tooltip on the picker button |

## Events

| Event | When |
|-------|------|
| `input` | Value changes on every keystroke |
| `change` | User commits a value |

## Common patterns

### Basic combobox
```html
<sp-field-label for="country">Country</sp-field-label>
<sp-combobox id="country" label="Country">
  <sp-menu-item value="us">United States</sp-menu-item>
  <sp-menu-item value="ca">Canada</sp-menu-item>
  <sp-menu-item value="uk">United Kingdom</sp-menu-item>
  <sp-menu-item value="au">Australia</sp-menu-item>
</sp-combobox>
```

### With autocomplete filtering
```html
<sp-combobox label="Font family" autocomplete="list">
  <sp-menu-item value="helvetica">Helvetica</sp-menu-item>
  <sp-menu-item value="arial">Arial</sp-menu-item>
  <sp-menu-item value="georgia">Georgia</sp-menu-item>
  <sp-menu-item value="garamond">Garamond</sp-menu-item>
</sp-combobox>
```

### With validation
```html
<sp-field-label for="city" required>City</sp-field-label>
<sp-combobox id="city" label="City" invalid>
  <sp-menu-item value="sf">San Francisco</sp-menu-item>
  <sp-menu-item value="ny">New York</sp-menu-item>
  <sp-help-text slot="help-text">Start typing to see suggestions.</sp-help-text>
  <sp-help-text slot="negative-help-text">Please enter or select a city.</sp-help-text>
</sp-combobox>
```

### Async options (pending)
```html
<sp-combobox label="Search users" pending pending-label="Searching users">
</sp-combobox>
```

## Keyboard navigation

| Key | Action |
|-----|--------|
| **↓** | Open list / move to next item |
| **↑** | Move to previous item |
| **Enter** | Select focused item; return focus to input |
| **Escape** | Close list; clear input if open, otherwise clear value |
| **Tab** | Accept current value; move focus out |

## Accessibility

- Always provide a label via `sp-field-label for="..."` or the `label` attribute
- `negative-help-text` is announced when `invalid` is set — use it to explain what needs fixing
- `pending` shows a spinner and disables input temporarily

## Gotchas

- `autocomplete="list"` filters the visible options as the user types — the filtering is case-insensitive substring matching; you can't customize the filter logic without replacing the items dynamically
- `autocomplete="none"` (default) shows all options regardless of input — the text field accepts any value
- Escape behavior: if the list is open, Escape closes it; if closed and field has a value, Escape clears it
- For async search (type-to-search), manage `pending` and `sp-menu-item` children dynamically in the `input` event handler
