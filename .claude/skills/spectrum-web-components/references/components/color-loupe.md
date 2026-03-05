# sp-color-loupe

**Package:** `@spectrum-web-components/color-loupe`
**Element:** `<sp-color-loupe>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/color-loupe--docs

## When to use

An **internal primitive** — the teardrop-shaped magnifier that appears above a color handle during drag, preventing the user's finger or cursor from obscuring the selected color. Managed automatically by `sp-color-handle`. Use it directly only if you are building a custom color control.

See also: [color-handle.md](./color-handle.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `color` | string | `'rgba(255, 0, 0, 0.5)'` | Any valid CSS color |
| `open` | boolean | `false` | Controls visibility — hidden when `false` |

## Behavior

- Purely presentational — no events, no keyboard interaction, no ARIA roles
- Transparent colors render an opacity checkerboard background for visual clarity
- Position must be managed externally via CSS; the component has no built-in positioning logic

## Usage example

```html
<div style="position: relative; display: inline-block;">
  <sp-color-loupe open color="hsl(200, 80%, 50%)" style="position: absolute; bottom: 100%;"></sp-color-loupe>
</div>
```

## Gotchas

- Completely hidden when `open` is `false` — no CSS transitions by default
- All accessibility context must come from the parent color component; do not rely on the loupe for screen reader communication
- Depends on `@spectrum-web-components/opacity-checkerboard` for transparent color visualization (bundled automatically)
