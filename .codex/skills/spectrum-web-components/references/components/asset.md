# sp-asset

**Package:** `@spectrum-web-components/asset`
**Element:** `<sp-asset>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/asset--docs

## When to use

Visually represent a file, folder, or image in your application — file pickers, card grids, asset browsers, media libraries. File and folder variants render built-in Spectrum SVGs. When `variant` is not set, the component renders slotted content (typically an `<img>`).

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `variant` | `'file'` \| `'folder'` \| `undefined` | `undefined` | Switches rendering mode; when set, slotted content is ignored |
| `label` | string | `''` | Accessible label (`aria-label`) for file/folder variants |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Custom content — typically `<img>` — used when `variant` is not set |

## Usage patterns

### Image asset

```html
<sp-asset style="height: 128px">
  <img src="photo.jpg" alt="Project cover photo" />
</sp-asset>
```

Height must be set explicitly — the image scales to fill it.

### File icon

```html
<sp-asset variant="file" label="Project Brief.pdf"></sp-asset>
```

### Folder icon

```html
<sp-asset variant="folder" label="Assets Folder"></sp-asset>
```

### In a card

```html
<sp-card label="hero.png">
  <sp-asset slot="cover-photo" style="height: 160px">
    <img src="hero.png" alt="" />
  </sp-asset>
</sp-card>
```

## Accessibility

- For file/folder variants, provide `label` — it becomes `aria-label` on the internal SVG (`role="img"`)
- For image variant, put descriptive alt text on the `<img>` element itself; `label` has no effect
- Decorative images that add no meaning beyond surrounding content should use `alt=""`

## Gotchas

- Setting `variant` completely disables slotted content — the two modes are mutually exclusive
- Without an explicit height (e.g. `style="height: 128px"`), image assets render at zero height
- The built-in file/folder SVGs are not styleable beyond color inheritance
