# sp-menu / sp-menu-item

**Package:** `@spectrum-web-components/menu`
**Import:** `import '@spectrum-web-components/menu/sp-menu.js';` and `import '@spectrum-web-components/menu/sp-menu-item.js';`

## Patterns

```html
<sp-menu @change=${(e: Event) => {
  this._selected = (e.target as Menu).value;
}}>
  <sp-menu-item value="copy">Copy</sp-menu-item>
  <sp-menu-item value="paste">Paste</sp-menu-item>
  <sp-menu-divider></sp-menu-divider>
  <sp-menu-item value="delete" disabled>Delete</sp-menu-item>
</sp-menu>

<!-- With icons -->
<sp-menu>
  <sp-menu-item>
    <sp-icon-copy slot="icon"></sp-icon-copy>
    Copy
  </sp-menu-item>
</sp-menu>

<!-- Groups -->
<sp-menu>
  <sp-menu-group>
    <span slot="header">Edit</span>
    <sp-menu-item>Cut</sp-menu-item>
    <sp-menu-item>Copy</sp-menu-item>
  </sp-menu-group>
</sp-menu>
```

## Key attributes (menu-item)

| Attribute | Type | Notes |
|-----------|------|-------|
| `value` | string | Selection value |
| `disabled` | boolean | |
| `selected` | boolean | |
| `href` | string | Renders as link |
