# sp-help-text

**Package:** `@spectrum-web-components/help-text`
**Element:** `<sp-help-text>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/help-text--docs

## When to use

Supplemental text below a form control — either informational guidance or an error message. Always placed inside a form control's named slot (`help-text` or `negative-help-text`) rather than after the control in DOM, so the form component can correctly associate it via `aria-describedby`.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `variant` | `neutral` \| `negative` | `neutral` | `negative` shows error styling |
| `icon` | boolean | `false` | Show an alert icon (in `negative` variant) |
| `disabled` | boolean | `false` | Match the parent control's disabled state |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | Should match the parent control |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Help text content |

## Usage pattern

`sp-help-text` is always used **inside** a form component's named slot:

```html
<sp-textfield label="Password">
  <sp-help-text slot="help-text">
    Must be at least 8 characters.
  </sp-help-text>
  <sp-help-text slot="negative-help-text" variant="negative" icon>
    Password is too short.
  </sp-help-text>
</sp-textfield>
```

The component shows `help-text` by default and switches to `negative-help-text` when `invalid` is set on the parent.

## Common patterns

### Informational help text
```html
<sp-textfield label="Username">
  <sp-help-text slot="help-text">3–20 characters; letters, numbers, underscores only.</sp-help-text>
</sp-textfield>
```

### Error message (shown when parent is invalid)
```html
<sp-textfield label="Email" invalid>
  <sp-help-text slot="help-text">Enter your work email address.</sp-help-text>
  <sp-help-text slot="negative-help-text" icon>Enter a valid email address.</sp-help-text>
</sp-textfield>
```

### In a picker
```html
<sp-picker label="Country" invalid>
  <sp-menu-item value="us">United States</sp-menu-item>
  <sp-help-text slot="description" variant="negative">Please select your country.</sp-help-text>
</sp-picker>
```

### Disabled (matches disabled control)
```html
<sp-textfield label="API key" disabled>
  <sp-help-text slot="help-text" disabled>Contact your admin for access.</sp-help-text>
</sp-textfield>
```

### With icon for emphasis
```html
<sp-textfield label="Credit card" invalid>
  <sp-help-text slot="negative-help-text" variant="negative" icon>
    Card number is invalid.
  </sp-help-text>
</sp-textfield>
```

## Writing good help text

- **Informational:** Describe the format, constraints, or purpose (1–2 sentences)
  - ✅ "Use the format YYYY-MM-DD"
  - ❌ "Enter a date" (too vague)
- **Error:** Explain how to fix the problem, not just that there is one
  - ✅ "Enter a date after today"
  - ❌ "Invalid date"

## Accessibility

- `sp-help-text` inside named slots is associated with the parent control via `aria-describedby` — this is the only correct way to use it
- Don't place `sp-help-text` as a sibling after the control — it won't be associated
- Error messages in `negative-help-text` are announced when the parent becomes `invalid`

## Gotchas

- **Slot name varies by component**: `sp-textfield` uses `help-text` and `negative-help-text`; `sp-picker` uses `description`; check each component's doc
- `disabled` on `sp-help-text` is purely visual — set it to match the disabled state of the parent for consistent appearance
- `icon` on a neutral `variant` has no visible effect — it only renders in `negative` variant
