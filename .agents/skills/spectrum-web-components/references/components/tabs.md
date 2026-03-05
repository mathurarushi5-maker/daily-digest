# sp-tabs

**Package:** `@spectrum-web-components/tabs`
**Import:** `import '@spectrum-web-components/tabs/sp-tabs.js';` and related

## Patterns

```html
<sp-tabs selected="overview" @change=${(e: Event) => {
  this._tab = (e.target as Tabs).selected;
}}>
  <sp-tab label="Overview" value="overview"></sp-tab>
  <sp-tab label="Details" value="details"></sp-tab>
  <sp-tab label="Settings" value="settings"></sp-tab>
  <sp-tab-panel value="overview">Overview content</sp-tab-panel>
  <sp-tab-panel value="details">Details content</sp-tab-panel>
  <sp-tab-panel value="settings">Settings content</sp-tab-panel>
</sp-tabs>

<!-- Compact -->
<sp-tabs selected="1" size="s" compact>
  <sp-tab label="Tab 1" value="1"></sp-tab>
  <sp-tab label="Tab 2" value="2"></sp-tab>
</sp-tabs>
```

## Key attributes

| Attribute | Type | Notes |
|-----------|------|-------|
| `selected` | string | Currently selected tab value |
| `direction` | `horizontal` \| `vertical` | Layout |
| `compact` | boolean | Reduced padding |
| `size` | `s` \| `m` \| `l` \| `xl` | |

## Event

Listen for `change` on `sp-tabs`, read `.selected`.
