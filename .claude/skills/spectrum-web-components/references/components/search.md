# sp-search

**Package:** `@spectrum-web-components/search`
**Element:** `<sp-search>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/search--docs

## When to use

A text input specifically styled for search — includes a search icon and a clear button. Use anywhere users need to filter or find content.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `value` | string | — | Current search text |
| `label` | string | `'Search'` | Accessible label (not visible by default) |
| `placeholder` | string | `'Search'` | Hint text |
| `disabled` | boolean | `false` | |
| `invalid` | boolean | `false` | |
| `readonly` | boolean | `false` | |
| `required` | boolean | `false` | |
| `quiet` | boolean | `false` | No visible background |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `action` | string | — | Form action URL (when used as a `<form>`) |
| `hold-value-on-escape` | boolean | `false` | Keep typed value when Escape pressed |

## Slots

| Slot | Purpose |
|------|---------|
| `help-text` | Informational text |
| `negative-help-text` | Error message |

## Events

| Event | When |
|-------|------|
| `input` | Value changes on each keystroke |
| `change` | User commits value |
| `submit` | Search submitted (Enter key or action button) |

## Common patterns

### Basic search
```html
<sp-search placeholder="Search files…"></sp-search>
```

### With explicit label
```html
<sp-search label="Search documents" placeholder="Type to search…"></sp-search>
```

### Quiet (embedded in a toolbar)
```html
<sp-search quiet placeholder="Filter…"></sp-search>
```

### Controlled search with live filtering
```js
const search = document.querySelector('sp-search');
search.addEventListener('input', (e) => {
  filterResults(e.target.value);
});
```

### Form-based search (submits to server)
```html
<form action="/search" method="get">
  <sp-search name="q" placeholder="Search…"></sp-search>
</form>
```

### Clearing with Escape (hold value option)
```html
<!-- Default: Escape clears the field -->
<sp-search placeholder="Search…"></sp-search>

<!-- hold-value-on-escape: Escape only closes suggestions, keeps text -->
<sp-search placeholder="Search…" hold-value-on-escape></sp-search>
```

## Accessibility

- `label` defaults to "Search" — override it for more specific contexts ("Search products", "Filter by name")
- Never use placeholder as the only label — it disappears when typing
- The clear button is automatically labeled for screen readers
- `submit` event is non-composed — it doesn't bubble past the shadow boundary

## Gotchas

- The `submit` event fires on Enter key or internal submit button click; listen for it rather than `keydown`
- `quiet` removes the background but keeps the search icon and clear button
- `sp-search` is a form-compatible element — it can be used inside `<form>` with a `name` attribute for native form submission
