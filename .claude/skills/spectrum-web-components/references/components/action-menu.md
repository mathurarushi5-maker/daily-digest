# sp-action-menu

**Package:** `@spectrum-web-components/action-menu`
**Import:** `import '@spectrum-web-components/action-menu/sp-action-menu.js';`

## When to use

Dropdown menu triggered by an action button. Combines `sp-action-button` with `sp-menu`.

## Patterns

```html
<sp-action-menu label="More actions">
  <sp-menu-item @click=${this._duplicate}>Duplicate</sp-menu-item>
  <sp-menu-item @click=${this._rename}>Rename</sp-menu-item>
  <sp-menu-divider></sp-menu-divider>
  <sp-menu-item @click=${this._delete}>Delete</sp-menu-item>
</sp-action-menu>

<!-- With custom trigger icon -->
<sp-action-menu label="Options">
  <sp-icon-more slot="icon"></sp-icon-more>
  <sp-menu-item>Option 1</sp-menu-item>
  <sp-menu-item>Option 2</sp-menu-item>
</sp-action-menu>
```

## Key attributes

| Attribute | Type | Notes |
|-----------|------|-------|
| `label` | string | Required accessible label |
| `quiet` | boolean | No visible background |
| `size` | `s` \| `m` \| `l` \| `xl` | |
| `placement` | string | Overlay placement |
