# sp-radio-group

**Package:** `@spectrum-web-components/radio`
**Element:** `<sp-radio-group>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/radio-group--docs

## When to use

Container for a set of mutually exclusive `sp-radio` options. Always required when using `sp-radio` — it manages selection state, keyboard navigation, and ARIA semantics for the group.

See also: [radio.md](./radio.md), [checkbox-vs-radio.md](./checkbox-vs-radio.md), [radio-vs-picker.md](./radio-vs-picker.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `selected` | string | — | `value` of the currently selected `sp-radio` |
| `disabled` | boolean | `false` | Disables all radios in the group |
| `invalid` | boolean | `false` | Error state for the whole group |
| `horizontal` | boolean | `false` | Lays options out in a row |
| `name` | string | — | Form field name (shared across all radios) |

## Events

| Event | When |
|-------|------|
| `change` | User selects a different option |

## Common patterns

### Basic group with field-label
```html
<sp-field-label for="plan">Subscription plan</sp-field-label>
<sp-radio-group id="plan" selected="monthly">
  <sp-radio value="monthly">Monthly</sp-radio>
  <sp-radio value="annual">Annual (save 20%)</sp-radio>
  <sp-radio value="lifetime">Lifetime</sp-radio>
</sp-radio-group>
```

### Horizontal layout
```html
<sp-field-label for="size">Size</sp-field-label>
<sp-radio-group id="size" horizontal>
  <sp-radio value="s">Small</sp-radio>
  <sp-radio value="m">Medium</sp-radio>
  <sp-radio value="l">Large</sp-radio>
</sp-radio-group>
```

### Invalid with help text
```html
<sp-field-label for="role" required>Role</sp-field-label>
<sp-radio-group id="role" invalid>
  <sp-radio value="viewer">Viewer</sp-radio>
  <sp-radio value="editor">Editor</sp-radio>
  <sp-radio value="admin">Admin</sp-radio>
  <sp-help-text slot="negative-help-text">Please select a role.</sp-help-text>
</sp-radio-group>
```

### Listening for selection changes
```js
const group = document.querySelector('sp-radio-group');
group.addEventListener('change', (e) => {
  console.log('Selected:', e.target.selected);
});
```

## Keyboard navigation

| Key | Action |
|-----|--------|
| **Tab** | Enter the group; focuses selected option (or first if none) |
| **Shift+Tab** | Exit the group |
| **← / ↑** | Move to previous option and select it |
| **→ / ↓** | Move to next option and select it |
| **Space** | Selects the focused option if not already selected |

The entire group is a single tab stop — arrow keys navigate within it.

## Accessibility

- `sp-radio-group` renders with `role="radiogroup"` automatically
- Pair with `sp-field-label` using matching `for`/`id` attributes for an accessible group label
- `invalid` on the group sets `aria-invalid` and should be accompanied by a `negative-help-text` slot
- The group is a single tab stop; internal navigation uses arrow keys — this matches native `<fieldset>` + `<input type="radio">` behavior

## Gotchas

- `selected` must match the `value` of one of the child `sp-radio` elements exactly
- Setting `disabled` on the group disables all radios — you can also disable individual radios by setting `disabled` on `sp-radio` directly
- `horizontal` is a layout-only attribute — it doesn't change keyboard behavior (arrow keys still work the same)
