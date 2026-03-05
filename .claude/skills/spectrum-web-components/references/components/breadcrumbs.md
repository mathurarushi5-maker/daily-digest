# sp-breadcrumbs

**Package:** `@spectrum-web-components/breadcrumbs`
**Elements:** `<sp-breadcrumbs>`, `<sp-breadcrumb-item>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/breadcrumbs--docs

## When to use

Show users where they are in a hierarchical structure and allow navigation back up the tree. Best for apps with deep navigation hierarchies (3+ levels).

Don't use breadcrumbs for flat navigation or as a substitute for primary navigation.

## Key attributes — sp-breadcrumbs

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `label` | string | `''` | Accessible name for the `<nav>` landmark |
| `max-visible-items` | number | `4` | Items shown before truncation with overflow menu |
| `menu-label` | string | `'More items'` | Accessible label for the overflow menu |
| `compact` | boolean | `false` | Reduces height |

## Key attributes — sp-breadcrumb-item

| Attribute | Type | Notes |
|-----------|------|-------|
| `href` | string | Navigation URL; omit for the current/last item |

## Slots

| Slot | On | Purpose |
|------|-----|---------|
| *(default)* | `sp-breadcrumb-item` | Item label text |
| `icon` | `sp-breadcrumbs` | Replace the overflow menu icon |
| `root` | `sp-breadcrumb-item` | Mark item to always remain visible even when truncated |

## Events

| Event | Fires on | When |
|-------|----------|------|
| `change` | `sp-breadcrumbs` | A breadcrumb item is clicked (not fired when using `href`) |

## Common patterns

### Basic breadcrumbs
```html
<sp-breadcrumbs label="Page navigation">
  <sp-breadcrumb-item href="/">Home</sp-breadcrumb-item>
  <sp-breadcrumb-item href="/products">Products</sp-breadcrumb-item>
  <sp-breadcrumb-item href="/products/cameras">Cameras</sp-breadcrumb-item>
  <sp-breadcrumb-item>EOS R5</sp-breadcrumb-item>
</sp-breadcrumbs>
```

### With truncation (more than max-visible-items)
```html
<sp-breadcrumbs max-visible-items="3" label="Page navigation">
  <sp-breadcrumb-item href="/">Home</sp-breadcrumb-item>
  <sp-breadcrumb-item href="/a">Level 1</sp-breadcrumb-item>
  <sp-breadcrumb-item href="/a/b">Level 2</sp-breadcrumb-item>
  <sp-breadcrumb-item href="/a/b/c">Level 3</sp-breadcrumb-item>
  <sp-breadcrumb-item>Current page</sp-breadcrumb-item>
</sp-breadcrumbs>
```

### With root item always visible
```html
<sp-breadcrumbs max-visible-items="2">
  <sp-breadcrumb-item href="/" slot="root">Home</sp-breadcrumb-item>
  <sp-breadcrumb-item href="/a">Level 1</sp-breadcrumb-item>
  <sp-breadcrumb-item href="/a/b">Level 2</sp-breadcrumb-item>
  <sp-breadcrumb-item>Current</sp-breadcrumb-item>
</sp-breadcrumbs>
```

### SPA navigation (click-based, no href)
```js
breadcrumbs.addEventListener('change', (e) => {
  // e.target is the clicked sp-breadcrumb-item
  router.navigate(e.target.dataset.path);
});
```

## Accessibility

- Renders as a `<nav>` element with `role="navigation"` — the `label` attribute provides its accessible name
- The last (current) item gets `aria-current="page"` automatically — don't add `href` to it
- Items overflow into an action menu when `max-visible-items` is exceeded; the menu is keyboard accessible
- Use `label` on the `sp-breadcrumbs` element, especially if there are multiple navigation landmarks on the page

## Gotchas

- The `change` event is **not fired** when items have `href` — with `href`, the browser handles navigation natively
- The last item (current page) should have no `href` — it's not a link, it's the current location
- `max-visible-items` counts include the overflow menu trigger itself; set it to at least 2
