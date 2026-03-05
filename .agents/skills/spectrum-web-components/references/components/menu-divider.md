# sp-menu-divider

**Package:** `@spectrum-web-components/menu`
**Element:** `<sp-menu-divider>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/menu--docs

## When to use

A horizontal rule separating sections within an `sp-menu`. Use to visually group related items without a labeled heading — typically between primary actions and destructive/secondary ones.

See also: [sp-menu.md](./sp-menu.md), [menu-group.md](./menu-group.md)

## Attributes

No attributes. This is a purely presentational element.

## Common patterns

### Separating action types
```html
<sp-menu label="Item actions">
  <sp-menu-item value="edit">Edit</sp-menu-item>
  <sp-menu-item value="duplicate">Duplicate</sp-menu-item>
  <sp-menu-item value="move">Move to…</sp-menu-item>
  <sp-menu-divider></sp-menu-divider>
  <sp-menu-item value="delete">Delete</sp-menu-item>
</sp-menu>
```

### Between groups
```html
<sp-menu label="Actions">
  <sp-menu-group label="View">
    <sp-menu-item value="zoom-in">Zoom in</sp-menu-item>
    <sp-menu-item value="zoom-out">Zoom out</sp-menu-item>
  </sp-menu-group>
  <sp-menu-divider></sp-menu-divider>
  <sp-menu-group label="Arrange">
    <sp-menu-item value="bring-front">Bring to front</sp-menu-item>
    <sp-menu-item value="send-back">Send to back</sp-menu-item>
  </sp-menu-group>
</sp-menu>
```

## Accessibility

- Renders as `role="separator"` — screen readers announce it as a separator between sections
- Not focusable or interactive

## Gotchas

- `sp-menu-divider` is not the same as `sp-divider` (the standalone Divider component) — they look similar but `sp-menu-divider` is specifically scoped for use inside menus
- Don't use a divider as a substitute for `sp-menu-group` when items share a logical grouping with a name — use both: group with label, then divider between groups if needed
