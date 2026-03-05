# sp-button-group

**Package:** `@spectrum-web-components/button-group`
**Element:** `<sp-button-group>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/button-group--docs

## When to use

Layout container for a set of related `sp-button` elements — typically a primary action alongside secondary/cancel options (e.g., Save + Cancel at the bottom of a form or dialog). Handles spacing and wrapping.

For toolbar-style action buttons with selection state, use `sp-action-group` instead.

See also: [button.md](./button.md), [action-group.md](./action-group.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `vertical` | boolean | `false` | Stack buttons vertically |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | `sp-button` elements |

## Common patterns

### Horizontal (default) — dialog/form footer
```html
<sp-button-group>
  <sp-button variant="secondary" treatment="outline">Cancel</sp-button>
  <sp-button variant="accent">Save</sp-button>
</sp-button-group>
```

### Three-button pattern
```html
<sp-button-group>
  <sp-button variant="secondary" treatment="outline">Cancel</sp-button>
  <sp-button variant="primary">Save draft</sp-button>
  <sp-button variant="accent">Publish</sp-button>
</sp-button-group>
```

### Vertical stack (mobile/narrow contexts)
```html
<sp-button-group vertical>
  <sp-button variant="accent">Continue</sp-button>
  <sp-button variant="secondary" treatment="outline">Go back</sp-button>
</sp-button-group>
```

## Accessibility

- No ARIA role beyond what the individual buttons provide
- Button order should reflect visual left-to-right order — don't put the primary action first in DOM if it appears last visually
- Ensure the primary action is always visually distinct (`variant="accent"` or `variant="primary"`)

## Gotchas

- `sp-button-group` only handles **layout** — it adds no selection semantics. For selectable button groups use `sp-action-group`
- In dialogs, the primary button typically appears on the right (last in DOM); `sp-button-group` preserves DOM order visually
