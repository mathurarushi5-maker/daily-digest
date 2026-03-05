# sp-swatch

**Package:** `@spectrum-web-components/swatch`
**Element:** `<sp-swatch>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/swatch--docs

## When to use

Display a small visual sample of a fill — a color, gradient, texture, or material — that a user can select to apply to an object. Common in color palette pickers, theme selectors, and fill/stroke panels. Use standalone as an interactive button, or group inside `sp-swatch-group` for selection behavior.

See also: [swatch-group.md](./swatch-group.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `color` | string | — | Any CSS color, gradient, or CSS variable |
| `label` | string | — | Accessible label; falls back to the `color` string if unset |
| `value` | string | — | Identifier used by parent group's `selected` array; falls back to `color` |
| `selected` | boolean | `false` | Selection state |
| `border` | `'light'` \| `'none'` \| `undefined` | — | `light` adds a subtle border; useful for light/white swatches |
| `rounding` | `'none'` \| `'full'` \| `undefined` | — | `none` = sharp corners; `full` = pill/circle |
| `shape` | `'rectangle'` \| `undefined` | — | `rectangle` for non-square swatches |
| `size` | `'xs'` \| `'s'` \| `'m'` \| `'l'` | — | **No default** — must be set on the swatch or inherited from a parent group |
| `mixed-value` | boolean | `false` | Shows a dash icon indicating multiple differing values |
| `nothing` | boolean | `false` | Represents transparent / no-fill state |
| `disabled` | boolean | `false` | Shows a circle-slash icon |

## Slots

| Slot | Purpose |
|------|---------|
| `image` | Custom image, texture, or gradient content |

## Events

| Event | Cancelable | Description |
|-------|-----------|-------------|
| `change` | Yes | Fired on click or Space/Enter; `preventDefault()` cancels the toggle |

## Common patterns

### Color swatch

```html
<sp-swatch color="#ff0000" label="Red" size="m"></sp-swatch>
```

### Gradient swatch

```html
<sp-swatch label="Ocean gradient" size="m">
  <div
    slot="image"
    style="width:100%;height:100%;background:linear-gradient(90deg,#002,#00f,#0cf);"
  ></div>
</sp-swatch>
```

### Shape and rounding variants

```html
<!-- Square, slightly rounded (default) -->
<sp-swatch color="orange" size="m"></sp-swatch>

<!-- Rectangle pill shape -->
<sp-swatch shape="rectangle" rounding="full" color="orange" size="m"></sp-swatch>

<!-- Sharp corners -->
<sp-swatch rounding="none" color="orange" size="m"></sp-swatch>
```

### Special states

```html
<!-- Light border (useful for white/near-white swatches) -->
<sp-swatch border="light" color="white" label="White" size="m"></sp-swatch>

<!-- No fill / transparent -->
<sp-swatch nothing label="No fill" size="m"></sp-swatch>

<!-- Mixed values -->
<sp-swatch mixed-value size="m"></sp-swatch>

<!-- Disabled -->
<sp-swatch disabled color="#5c6bc0" size="m"></sp-swatch>
```

### Listening to selection

```js
swatch.addEventListener('change', (e) => {
  console.log('selected:', e.target.selected);
  // e.preventDefault() to cancel the toggle
});
```

## Accessibility

- `role="button"` with `aria-pressed` by default; parent group overrides this to `role="radio"` or `role="checkbox"` as appropriate
- `aria-label` is set to `label`, falling back to the `color` string, or "Mixed" when `mixed-value` is set
- Keyboard: Space toggles (via keydown+keyup pair), Enter activates immediately

## Gotchas

- `size` has **no default** — always set it on the swatch or on a parent `sp-swatch-group`; without size, the swatch renders without size styles
- Calling `toggle()` programmatically or setting `swatch.selected = true` does not dispatch a `change` event — only user interaction does
- `value` is computed as `value attribute → color → label` in priority order; set `value` explicitly for reliable group tracking
- `mixed-value` only renders a dash icon and "Mixed" aria-label; it does not affect the `selected` state or group selection
