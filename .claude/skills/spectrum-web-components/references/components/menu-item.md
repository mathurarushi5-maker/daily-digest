# sp-menu-item

**Package:** `@spectrum-web-components/menu`
**Element:** `<sp-menu-item>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/menu-item--docs

## When to use

A single option or action within an `sp-menu`. Can represent an action, a selectable value, or a navigation link.

See also: [sp-menu.md](./sp-menu.md), [menu-group.md](./menu-group.md), [menu-divider.md](./menu-divider.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `value` | string | — | Identifies this item; returned in the menu's `change` event |
| `selected` | boolean | `false` | Pre-selected state (use with `selects` on parent menu) |
| `disabled` | boolean | `false` | Prevents interaction |
| `href` | string | — | Renders item as a link |
| `target` | string | — | Link target (use with `href`) |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Item label text |
| `icon` | Leading icon |
| `value` | Trailing value/description text |
| `submenu` | Nested `sp-menu` for submenu |

## Common patterns

### Basic item
```html
<sp-menu-item value="duplicate">Duplicate</sp-menu-item>
```

### With leading icon
```html
<sp-menu-item value="cut">
  <sp-icon-cut slot="icon"></sp-icon-cut>
  Cut
</sp-menu-item>
```

### With trailing value text
```html
<sp-menu-item value="save">
  Save
  <span slot="value">⌘S</span>
</sp-menu-item>
```

### As a link
```html
<sp-menu-item href="/settings" target="_self">
  Settings
</sp-menu-item>
```

### Disabled item
```html
<sp-menu-item value="delete" disabled>Delete</sp-menu-item>
```

### With submenu
```html
<sp-menu-item value="export">
  Export as…
  <sp-menu slot="submenu" label="Export formats">
    <sp-menu-item value="png">PNG</sp-menu-item>
    <sp-menu-item value="svg">SVG</sp-menu-item>
    <sp-menu-item value="pdf">PDF</sp-menu-item>
  </sp-menu>
</sp-menu-item>
```

## Accessibility

- The slot content is the accessible label — always provide descriptive text
- `disabled` items remain in the DOM and are announced by screen readers as unavailable
- Icon-only items (no text) are not recommended — always include label text
- When used as a link (`href`), the item renders as `<a>` with appropriate role

## Gotchas

- `change` events bubble to the parent `sp-menu`, not to the item itself — listen on the menu
- `selected` on an item should reflect the parent menu's `value` — don't set it manually unless the parent menu has `selects` set
- The `value` slot (trailing text) is purely visual — it does not affect the item's `value` attribute
- Submenu arrow navigation: **→** opens a submenu, **←** closes it and returns focus to the parent item
