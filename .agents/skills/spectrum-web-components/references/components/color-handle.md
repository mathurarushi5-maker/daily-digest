# sp-color-handle

**Package:** `@spectrum-web-components/color-handle`
**Element:** `<sp-color-handle>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/color-handle--docs

## When to use

An **internal primitive** — the draggable control point rendered inside `sp-color-area`, `sp-color-slider`, and `sp-color-wheel`. Use it directly only if you are building a custom color picker from scratch.

See also: [color-area.md](./color-area.md), [color-loupe.md](./color-loupe.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `color` | string | `'rgba(255, 0, 0, 0.5)'` | Any valid CSS color |
| `disabled` | boolean | `false` | Prevents interaction; also hides the loupe |
| `focused` | boolean | `false` | Visual focus indicator — set by parent components |
| `open` | boolean | `false` | Forces the color loupe open |

## Behavior

The handle automatically:
- Shows a `sp-color-loupe` on `pointerdown` (so the user's finger doesn't obscure the selected color)
- Acquires pointer capture on `pointerdown`, releases on `pointerup`/`pointercancel`
- Suppresses the loupe when `disabled` is set (regardless of `open`)

## Usage example

```html
<!-- Inside a custom color picker -->
<div style="position: relative; width: 200px; height: 200px; background: ...;">
  <sp-color-handle
    color="hsl(200, 80%, 50%)"
    style="position: absolute; left: 60%; top: 40%; transform: translate(-50%, -50%);"
  ></sp-color-handle>
</div>
```

## Gotchas

- Positioning and coordinate math are entirely the responsibility of the parent — this component only renders the visual handle and loupe
- `focused` is a reflected boolean meant to be set programmatically by the parent; it does not manage browser focus itself
- `open` is suppressed when `disabled` is `true` — the binding is effectively `open && !disabled`
- Automatically registers `sp-color-loupe` — no separate import needed when using `sp-color-handle`
