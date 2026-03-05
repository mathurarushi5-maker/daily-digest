# sp-top-nav

**Package:** `@spectrum-web-components/top-nav`
**Elements:** `<sp-top-nav>`, `<sp-top-nav-item>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/top-nav--docs

## When to use

Horizontal navigation bar at the top of a page or application shell. Best for flat top-level navigation with 3–7 items.

For hierarchical or sidebar navigation, use `sp-sidenav`. For in-page section switching, use `sp-tabs`.

## Key attributes — sp-top-nav

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `label` | string | — | Accessible name for the `<nav>` landmark |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `quiet` | boolean | `false` | Removes the bottom border |
| `selected` | string | — | URL-matched selected item |
| `ignore-url-parts` | string | — | Space-separated URL parts to ignore when matching |

## Key attributes — sp-top-nav-item

| Attribute | Type | Notes |
|-----------|------|-------|
| `href` | string | Navigation URL |
| `selected` | boolean | Active state |
| `download` | string | Treat link as download |
| `target` | string | Link target |

## Slots — sp-top-nav

| Slot | Purpose |
|------|---------|
| *(default)* | `sp-top-nav-item` elements |

## Slots — sp-top-nav-item

| Slot | Purpose |
|------|---------|
| *(default)* | Item label text |

## Common patterns

### Basic top nav
```html
<sp-top-nav label="Main navigation">
  <sp-top-nav-item href="/">Home</sp-top-nav-item>
  <sp-top-nav-item href="/features">Features</sp-top-nav-item>
  <sp-top-nav-item href="/pricing">Pricing</sp-top-nav-item>
  <sp-top-nav-item href="/docs" selected>Docs</sp-top-nav-item>
</sp-top-nav>
```

### Auto-select by URL
```html
<!-- The currently matching href gets selected automatically -->
<sp-top-nav label="Main navigation" selected="/pricing">
  <sp-top-nav-item href="/">Home</sp-top-nav-item>
  <sp-top-nav-item href="/pricing">Pricing</sp-top-nav-item>
</sp-top-nav>
```

### Quiet (no bottom border)
```html
<sp-top-nav quiet label="App navigation">
  <sp-top-nav-item href="/dashboard" selected>Dashboard</sp-top-nav-item>
  <sp-top-nav-item href="/reports">Reports</sp-top-nav-item>
</sp-top-nav>
```

## Keyboard navigation

| Key | Action |
|-----|--------|
| **Tab** | Move focus between nav items |
| **Enter** | Activate focused item |

## Accessibility

- Renders as `<nav>` with `role="navigation"` — set `label` to distinguish it from other navs on the page
- The selected item gets `aria-current="page"` automatically
- All items are standard links (`<a>`) when `href` is set — full keyboard and screen reader support

## Gotchas

- `sp-top-nav` does not automatically determine selected state from the current URL — you must set `selected` on the `sp-top-nav` matching the current path, or set `selected` on the individual `sp-top-nav-item`
- Avoid putting more than ~7 items in a top nav — overflow is not handled automatically; items will wrap
- For dropdown/fly-out menus under top-nav items, pair with `overlay-trigger` + `sp-menu`
