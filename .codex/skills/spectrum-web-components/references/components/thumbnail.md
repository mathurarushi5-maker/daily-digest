# sp-thumbnail

**Package:** `@spectrum-web-components/thumbnail`
**Element:** `<sp-thumbnail>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/thumbnail--docs

## When to use

A fixed-size container for previewing images — file thumbnails in an asset browser, layer previews, image pickers. Often used inside `sp-card` or table cells.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `size` | number | — | Dimension in px: 50, 75, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000 |
| `cover` | boolean | `false` | Image fills the thumbnail (object-fit: cover) |
| `layer` | boolean | `false` | Layer management context — shows selected/focused states |
| `selected` | boolean | `false` | Selection state (requires `layer`) |
| `focused` | boolean | `false` | Focus state |
| `disabled` | boolean | `false` | |
| `background` | string | — | CSS `background` value for letterboxing |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | `<img>` element to display |

## Common patterns

### Basic thumbnail
```html
<sp-thumbnail size="100">
  <img src="photo.jpg" alt="Mountain landscape" />
</sp-thumbnail>
```

### Cover mode (fills bounds, may crop)
```html
<sp-thumbnail size="200" cover>
  <img src="photo.jpg" alt="Product photo" />
</sp-thumbnail>
```

### With letterbox background
```html
<sp-thumbnail size="100" background="#f0f0f0">
  <img src="logo.svg" alt="Company logo" />
</sp-thumbnail>
```

### In a layer panel (selected state)
```html
<sp-thumbnail size="75" layer selected>
  <img src="layer1.png" alt="Background layer" />
</sp-thumbnail>
```

### Grid of thumbnails
```html
<div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
  <sp-thumbnail size="100" cover>
    <img src="img1.jpg" alt="Photo 1" />
  </sp-thumbnail>
  <sp-thumbnail size="100" cover>
    <img src="img2.jpg" alt="Photo 2" />
  </sp-thumbnail>
</div>
```

## Accessibility

- The `alt` attribute must be set on the `<img>` inside the thumbnail — `sp-thumbnail` itself has no alt attribute
- Use `alt=""` for purely decorative thumbnails (where the surrounding context already describes the image)
- `sp-thumbnail` is not interactive by itself — wrap in a button or link if it should be clickable

## Gotchas

- `size` is a specific set of numeric values, not arbitrary px — only the values listed above are valid
- `selected` and `focused` states are only visually meaningful when `layer` is set
- `sp-thumbnail` is not interactive — if you need click behavior, wrap it in an `sp-action-button` or `<button>`
