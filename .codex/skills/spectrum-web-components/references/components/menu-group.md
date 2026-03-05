# sp-menu-group

**Package:** `@spectrum-web-components/menu`
**Element:** `<sp-menu-group>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/menu--docs

## When to use

Groups related `sp-menu-item` elements within an `sp-menu` under a shared heading. Purely organizational — does not affect selection or event behavior.

See also: [sp-menu.md](./sp-menu.md), [menu-item.md](./menu-item.md), [menu-divider.md](./menu-divider.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `label` | string | — | Group heading text (visible and used for accessibility) |
| `selects` | `single` \| `multiple` \| `inherit` | — | Override selection behavior for items in this group |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | `sp-menu-item` elements |
| `label` | Custom label content (alternative to `label` attribute) |

## Common patterns

### Basic group
```html
<sp-menu label="Actions">
  <sp-menu-group label="File">
    <sp-menu-item value="new">New</sp-menu-item>
    <sp-menu-item value="open">Open…</sp-menu-item>
    <sp-menu-item value="save">Save</sp-menu-item>
  </sp-menu-group>
  <sp-menu-group label="Edit">
    <sp-menu-item value="cut">Cut</sp-menu-item>
    <sp-menu-item value="copy">Copy</sp-menu-item>
    <sp-menu-item value="paste">Paste</sp-menu-item>
  </sp-menu-group>
</sp-menu>
```

### Mixed: group + ungrouped items + divider
```html
<sp-menu label="Document actions">
  <sp-menu-group label="Create">
    <sp-menu-item value="new-doc">New document</sp-menu-item>
    <sp-menu-item value="new-folder">New folder</sp-menu-item>
  </sp-menu-group>
  <sp-menu-divider></sp-menu-divider>
  <sp-menu-item value="delete">Delete</sp-menu-item>
</sp-menu>
```

### Group with custom label slot
```html
<sp-menu-group>
  <span slot="label">
    <sp-icon-star></sp-icon-star> Favorites
  </span>
  <sp-menu-item value="item1">Item 1</sp-menu-item>
</sp-menu-group>
```

## Accessibility

- The `label` attribute renders as a visible group heading and is used as the accessible label for the group
- Screen readers announce the group label when entering the group
- The group heading is not interactive — it's not focusable and cannot be selected

## Gotchas

- `sp-menu-group` does not add a visual divider between groups — use `sp-menu-divider` explicitly if you want a separator line
- The `selects` attribute on a group overrides the parent menu's `selects` for items within the group, enabling mixed single/multiple selection within one menu
