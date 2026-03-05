# sp-card

**Package:** `@spectrum-web-components/card`
**Element:** `<sp-card>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/card--docs

## When to use

Display a collection of related information — typically a media asset with metadata. Cards can be static, linkable, or selectable. Common in asset browsers, galleries, and content grids.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `heading` | string | `''` | Card title (or use `heading` slot for HTML) |
| `subheading` | string | `''` | Secondary title |
| `variant` | `standard` \| `gallery` \| `quiet` | `standard` | Layout style |
| `horizontal` | boolean | `false` | Image left, text right |
| `toggles` | boolean | `false` | Makes card selectable |
| `selected` | boolean | `false` | Selection state |
| `href` | string | — | Makes card a link |
| `target` | string | — | Link target (with `href`) |
| `download` | string | — | Treat as download link |
| `asset` | `file` \| `folder` | — | Show file/folder placeholder instead of image |
| `label` | string | — | Accessible label (supplements heading for screen readers) |

## Slots

| Slot | Purpose |
|------|---------|
| `cover-photo` | Image for `standard` and `quiet` variants |
| `preview` | Image for `gallery` variant |
| `heading` | HTML heading content (overrides `heading` attribute) |
| `subheading` | HTML subheading |
| `description` | Additional detail text |
| `footer` | Footer content |
| `actions` | `sp-action-menu` for card-level actions |

## Events

| Event | When |
|-------|------|
| `change` | `selected` changes (when `toggles` is set) |

## Common patterns

### Standard card
```html
<sp-card heading="Mountain Sunset" subheading="JPG · 4.2 MB">
  <img slot="cover-photo" src="sunset.jpg" alt="Mountain sunset photo" />
  <div slot="description">Taken in Yosemite, 2024</div>
  <div slot="footer">Oct 15, 2024</div>
</sp-card>
```

### With actions menu
```html
<sp-card heading="Report Q3" subheading="PDF">
  <img slot="cover-photo" src="report-thumb.jpg" alt="" />
  <sp-action-menu slot="actions" label="Card actions" quiet>
    <sp-menu-item value="download">Download</sp-menu-item>
    <sp-menu-item value="share">Share</sp-menu-item>
    <sp-menu-divider></sp-menu-divider>
    <sp-menu-item value="delete">Delete</sp-menu-item>
  </sp-action-menu>
</sp-card>
```

### Selectable card (toggles)
```html
<sp-card toggles heading="Photo.jpg" subheading="JPG">
  <img slot="cover-photo" src="photo.jpg" alt="Photo" />
</sp-card>
```

### Link card
```html
<sp-card
  heading="Getting Started"
  subheading="Documentation"
  href="/docs/getting-started"
  target="_self">
  <img slot="cover-photo" src="docs-thumb.jpg" alt="" />
</sp-card>
```

### Gallery variant (larger preview)
```html
<sp-card variant="gallery" heading="Illustration" subheading="SVG">
  <img slot="preview" src="illustration.svg" alt="Abstract illustration" />
</sp-card>
```

### Quiet variant
```html
<sp-card variant="quiet" heading="Asset Name" subheading="PNG">
  <img slot="preview" src="asset.png" alt="Asset preview" />
  <sp-action-menu slot="actions" label="Actions" quiet>
    <sp-menu-item>Edit</sp-menu-item>
  </sp-action-menu>
</sp-card>
```

### Horizontal layout
```html
<sp-card horizontal heading="Document" subheading="DOCX · 120 KB">
  <img slot="cover-photo" src="doc-thumb.jpg" alt="" />
  <div slot="description">Last modified yesterday</div>
</sp-card>
```

### File/folder placeholder (no image)
```html
<sp-card asset="file" heading="report.pdf" subheading="PDF"></sp-card>
<sp-card asset="folder" heading="Projects" subheading="12 items"></sp-card>
```

## Accessibility

- `heading` is the primary accessible name — keep it to 5–7 words, make the first word meaningful
- `label` supplements `heading` for screen readers when more context is needed
- Cover photo `alt` text: use `""` for purely decorative images; describe meaningful content
- Selectable cards (`toggles`) communicate selection state via `aria-selected`
- Link cards render as `<a>` elements — all standard link accessibility applies

## Gotchas

- `cover-photo` slot is for `standard`/`quiet` variants; `preview` slot is for the `gallery` variant — using the wrong slot silently renders nothing
- `toggles` must be set for the `change` event and `selected` state to work
- `horizontal` only affects layout — the `cover-photo` slot is still used
- Actions menu (`slot="actions"`) is always quiet inside cards — `quiet` on the `sp-action-menu` is the right approach
