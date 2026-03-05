# sp-switch

**Package:** `@spectrum-web-components/switch`
**Import:** `import '@spectrum-web-components/switch/sp-switch.js';`

## When to use

On/off toggle for settings that take effect immediately. For multiple-choice selection use checkboxes.

## Key attributes

| Attribute | Type | Default |
|-----------|------|---------|
| `checked` | boolean | `false` |
| `disabled` | boolean | `false` |
| `emphasized` | boolean | `false` |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` |

## Patterns

```html
<sp-switch @change=${(e: Event) => {
  this._darkMode = (e.target as Switch).checked;
}}>
  Dark mode
</sp-switch>

<!-- Emphasized -->
<sp-switch emphasized ?checked=${this._enabled}>
  Enable notifications
</sp-switch>
```

## Event

Listen for `change`, read `.checked` from `e.target`.
