# sp-sidenav

**Package:** `@spectrum-web-components/sidenav`
**Elements:** `<sp-sidenav>`, `<sp-sidenav-item>`, `<sp-sidenav-heading>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/sidenav--docs

## When to use

Vertical navigation for app sections, typically in a left sidebar. Supports flat lists, headings, and multi-level hierarchical navigation.

## Key attributes — sp-sidenav

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `label` | string | — | Accessible name for the `<nav>` landmark |
| `value` | string | — | Currently selected item's value |
| `variant` | `multilevel` | — | Enables expandable nested items |
| `manage-tab-index` | boolean | `false` | Single tab-stop with arrow key navigation within |
| `disabled` | boolean | `false` | |

## Key attributes — sp-sidenav-item

| Attribute | Type | Notes |
|-----------|------|-------|
| `href` | string | Navigation URL |
| `value` | string | Value for programmatic selection tracking |
| `selected` | boolean | Active/current state |
| `disabled` | boolean | |
| `expanded` | boolean | For multilevel: open/close child items |

## Key attributes — sp-sidenav-heading

| Attribute | Type | Notes |
|-----------|------|-------|
| *(default slot)* | — | Section label text |

## Slots — sp-sidenav-item

| Slot | Purpose |
|------|---------|
| *(default)* | Item label |
| `icon` | Leading icon |

## Events

| Event | Fires on | When |
|-------|----------|------|
| `change` | `sp-sidenav` | Selected item changes (cancelable) |

## Common patterns

### Basic sidenav with headings
```html
<sp-sidenav label="App navigation" value="dashboard">
  <sp-sidenav-heading>Main</sp-sidenav-heading>
  <sp-sidenav-item href="/dashboard" value="dashboard">Dashboard</sp-sidenav-item>
  <sp-sidenav-item href="/projects" value="projects">Projects</sp-sidenav-item>

  <sp-sidenav-heading>Settings</sp-sidenav-heading>
  <sp-sidenav-item href="/settings/account" value="account">Account</sp-sidenav-item>
  <sp-sidenav-item href="/settings/billing" value="billing">Billing</sp-sidenav-item>
</sp-sidenav>
```

### Multi-level (expandable)
```html
<sp-sidenav label="App navigation" variant="multilevel" value="reports-overview">
  <sp-sidenav-item href="/dashboard" value="dashboard">Dashboard</sp-sidenav-item>
  <sp-sidenav-item value="reports" expanded>
    Reports
    <sp-sidenav-item slot="descendant" href="/reports/overview" value="reports-overview">
      Overview
    </sp-sidenav-item>
    <sp-sidenav-item slot="descendant" href="/reports/detail" value="reports-detail">
      Detail
    </sp-sidenav-item>
  </sp-sidenav-item>
</sp-sidenav>
```

### With icons
```html
<sp-sidenav label="App navigation">
  <sp-sidenav-item href="/home" value="home">
    <sp-icon-home slot="icon"></sp-icon-home>
    Home
  </sp-sidenav-item>
  <sp-sidenav-item href="/settings" value="settings">
    <sp-icon-settings slot="icon"></sp-icon-settings>
    Settings
  </sp-sidenav-item>
</sp-sidenav>
```

### With manage-tab-index (single tab stop)
```html
<sp-sidenav label="App navigation" manage-tab-index>
  <sp-sidenav-item href="/a" value="a">Item A</sp-sidenav-item>
  <sp-sidenav-item href="/b" value="b">Item B</sp-sidenav-item>
</sp-sidenav>
```

## Keyboard navigation

| Key | Action |
|-----|--------|
| **Tab** | Move focus into/out of sidenav |
| **↑ / ↓** | Move between items (when `manage-tab-index` is set) |
| **Enter** | Select item / toggle expand for parent items |
| **→** | Expand a collapsed parent item |
| **←** | Collapse an expanded parent item |

## Accessibility

- Renders as `<nav>` — use `label` to give it a unique accessible name, especially when multiple navs exist on a page
- Selected item receives `aria-current="page"`
- Parent items with children use `aria-expanded`
- `manage-tab-index` implements roving tabindex — the nav becomes a single tab stop, which is better for large navs

## Gotchas

- For multi-level navigation, set `variant="multilevel"` on the root `sp-sidenav`, then nest `sp-sidenav-item` elements using `slot="descendant"` inside parent items
- `manage-tab-index` changes keyboard behavior significantly — test both modes for your use case
- `change` event fires when selection changes by user action; set `value` on the `sp-sidenav` for programmatic selection
