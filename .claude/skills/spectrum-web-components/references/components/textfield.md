# sp-textfield

**Package:** `@spectrum-web-components/textfield`
**Import:** `import '@spectrum-web-components/textfield/sp-textfield.js';`

## When to use

Single-line and multi-line text input. For numeric input prefer `sp-number-field`. For selection prefer `sp-picker` or `sp-combobox`.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `label` | string | `''` | Accessible label |
| `placeholder` | string | `''` | Hint text |
| `value` | string | — | Current value |
| `type` | `text` \| `email` \| `tel` \| `url` \| `password` | `text` | |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `disabled` | boolean | `false` | |
| `readonly` | boolean | `false` | |
| `invalid` | boolean | `false` | Error state |
| `valid` | boolean | `false` | Success state |
| `required` | boolean | `false` | |
| `quiet` | boolean | `false` | Minimal border |
| `multiline` | boolean | `false` | Textarea mode |
| `grows` | boolean | `false` | Auto-resize (requires multiline) |
| `pattern` | string | — | Regex validation |

## Slots

| Slot | Purpose |
|------|---------|
| `help-text` | Informational text below field |
| `negative-help-text` | Error message (shown when invalid) |
| `icon` | Leading icon |

## Events

| Event | When |
|-------|------|
| `input` | Every keystroke |
| `change` | Blur / Enter |

## Patterns

```html
<!-- Basic -->
<sp-textfield label="Email" type="email" autocomplete="email">
  <sp-help-text slot="help-text">We'll never share your email.</sp-help-text>
</sp-textfield>

<!-- Validation -->
<sp-textfield label="Password" type="password" invalid>
  <sp-help-text slot="help-text">Must be at least 8 characters.</sp-help-text>
  <sp-help-text slot="negative-help-text">Password is too short.</sp-help-text>
</sp-textfield>

<!-- Multiline -->
<sp-textfield label="Notes" multiline grows placeholder="Add notes..."></sp-textfield>
```

## Gotchas

- `placeholder` is not a substitute for a label
- `grows` only works with `multiline`
- `change` fires on blur/Enter, not on every keystroke — use `input` for real-time
