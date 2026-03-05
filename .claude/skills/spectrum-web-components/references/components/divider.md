# sp-divider

**Package:** `@spectrum-web-components/divider`
**Element:** `<sp-divider>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/divider--docs

## When to use

A visual separator between distinct sections of content. Three sizes communicate the weight of the separation:

| Size | Use for |
|------|---------|
| `s` | Separating similar items (table rows, list items) |
| `m` | Dividing subsections within a content area |
| `l` | Separating major page sections or after a page/section title |

Note: `sp-menu-divider` is a separate component for use inside menus — don't use `sp-divider` inside `sp-menu`.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `size` | `s` \| `m` \| `l` | `m` | Visual weight |
| `vertical` | boolean | `false` | Horizontal by default |
| `static-color` | string | — | For use on colored backgrounds |

## Common patterns

### Horizontal divider between sections
```html
<section>
  <h2>Section A</h2>
  <p>Content A</p>
</section>
<sp-divider size="l"></sp-divider>
<section>
  <h2>Section B</h2>
  <p>Content B</p>
</section>
```

### Vertical divider between inline elements
```html
<div style="display: flex; align-items: center; gap: 0.5rem;">
  <sp-action-button>Cut</sp-action-button>
  <sp-divider vertical size="m" style="height: 1.5rem;"></sp-divider>
  <sp-action-button>Copy</sp-action-button>
  <sp-action-button>Paste</sp-action-button>
</div>
```

### Small divider in a list
```html
<div>
  <p>Item 1</p>
  <sp-divider size="s"></sp-divider>
  <p>Item 2</p>
  <sp-divider size="s"></sp-divider>
  <p>Item 3</p>
</div>
```

## Accessibility

- Renders with `role="separator"` — screen readers announce it as a separator
- `aria-orientation="vertical"` is set automatically when `vertical` is true
- No keyboard interaction

## Gotchas

- Vertical dividers need an explicit `height` set via CSS — they won't inherit height from context automatically
- `sp-divider` is for layout separators. For dividers inside `sp-menu`, use `sp-menu-divider` instead
