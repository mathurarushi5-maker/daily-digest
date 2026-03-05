# sp-slider

**Package:** `@spectrum-web-components/slider`
**Elements:** `<sp-slider>`, `<sp-slider-handle>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/slider--docs

## When to use

Select a numeric value from a continuous or stepped range where the relative position matters — volume, brightness, opacity, image adjustments. Use `sp-number-field` when the exact value is more important than the position.

See also: [number-field.md](./number-field.md)

## Key attributes — sp-slider

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `label` | string | `''` | Accessible label (also visible) |
| `value` | number | — | Current value |
| `min` | number | `0` | |
| `max` | number | `100` | |
| `step` | number | `1` | |
| `variant` | `filled` \| `ramp` \| `range` \| `tick` | — | Visual style |
| `fill-start` | number \| boolean | — | Start point for fill (e.g., 0 for volume) |
| `editable` | boolean | `false` | Show a number field alongside the slider |
| `hide-stepper` | boolean | `false` | Hide stepper on editable number field |
| `tick-step` | number | `0` | Interval between tick marks |
| `tick-labels` | boolean | `false` | Show labels on ticks |
| `label-visibility` | `text` \| `value` \| `none` | `text` | What to show as the label |
| `quiet` | boolean | `false` | |
| `disabled` | boolean | `false` | |
| `indeterminate` | boolean | `false` | Multiple values selected |
| `default-value` | number | — | Double-click to reset |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `format-options` | `Intl.NumberFormatOptions` | — | Value display formatting |

## Key attributes — sp-slider-handle (range variant)

| Attribute | Type | Notes |
|-----------|------|-------|
| `name` | string | Identifies the handle (e.g., `min`, `max`) |
| `label` | string | Accessible label for this handle |
| `value` | number | Handle position |
| `min` | `number` \| `'previous'` | Min constraint relative to other handles |
| `max` | `number` \| `'next'` | Max constraint relative to other handles |

## Events

| Event | When |
|-------|------|
| `input` | Value changes during drag |
| `change` | User commits value (mouseup / keyup) |

## Common patterns

### Basic slider
```html
<sp-slider label="Volume" min="0" max="100" value="60"></sp-slider>
```

### Filled variant (highlights from min to handle)
```html
<sp-slider label="Brightness" variant="filled" min="0" max="100" value="75"></sp-slider>
```

### With fill-start at zero (good for signed ranges)
```html
<sp-slider label="Balance" variant="filled" min="-100" max="100" value="20" fill-start="0"></sp-slider>
```

### With editable number field
```html
<sp-slider label="Opacity" min="0" max="100" value="50" editable></sp-slider>
```

### With ticks
```html
<sp-slider label="Quality" min="0" max="10" step="1" variant="tick" tick-step="1" tick-labels></sp-slider>
```

### Range slider (two handles)
```html
<sp-slider label="Price range" variant="range" min="0" max="1000">
  <sp-slider-handle slot="handle" name="min" label="Minimum price" value="100" max="next"></sp-slider-handle>
  <sp-slider-handle slot="handle" name="max" label="Maximum price" value="600" min="previous"></sp-slider-handle>
</sp-slider>
```

### With formatting
```html
<sp-slider
  label="Budget"
  min="0"
  max="10000"
  value="2500"
  format-options='{"style":"currency","currency":"USD","maximumFractionDigits":0}'>
</sp-slider>
```

### Listening for changes
```js
slider.addEventListener('change', (e) => {
  console.log('value:', e.target.value);
});
```

## Keyboard navigation

| Key | Action |
|-----|--------|
| **← / ↓** | Decrease by `step` |
| **→ / ↑** | Increase by `step` |
| **Page Down / Up** | Decrease / increase by 10% of range |
| **Home / End** | Jump to `min` / `max` |
| **Double-click** | Reset to `default-value` (if set) |

## Accessibility

- Always provide `label` — it's both visible and accessible
- For range sliders, each `sp-slider-handle` must have its own `label` (e.g., "Minimum price", "Maximum price")
- `indeterminate` indicates multiple values are selected (common in multi-object property panels)
- `editable` adds a number field for precise input — don't hide it without a good reason

## Gotchas

- `label-visibility="none"` hides the label visually but keeps `label` as the accessible name — don't omit `label` entirely
- Range variant requires `sp-slider-handle` elements in the `handle` slot — the basic `value` attribute is ignored
- `min="previous"` and `max="next"` on handles create dynamic constraints so handles can't cross each other
- `format-options` affects display only; `value` is always a raw number
