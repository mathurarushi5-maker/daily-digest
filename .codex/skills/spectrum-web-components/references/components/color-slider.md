# sp-color-slider

**Package:** `@spectrum-web-components/color-slider`
**Element:** `<sp-color-slider>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/color-slider--docs

## When to use

Use `sp-color-slider` to let users adjust a single color channel by dragging a thumb along a gradient track. It is most commonly used as a **hue selector** in a color picker, where the gradient represents the full hue spectrum (0–360°). It can be oriented horizontally or vertically.

Pair it with `sp-color-area` and/or `sp-color-wheel` to build a complete color selection experience. Use `sp-color-wheel` when a circular hue dial is preferred over a linear track.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `color` | `ColorTypes` | — | Current color value; accepts hex, RGB/RGBA, HSL/HSLA, HSV/HSVA, named colors |
| `value` | number | — | Numeric position of the slider (0–360 for hue) |
| `step` | number | `1` | Keyboard navigation increment |
| `label` | string | `'hue'` | Accessible label announced to screen readers |
| `vertical` | boolean | `false` | Renders slider in vertical orientation |
| `disabled` | boolean | `false` | Prevents interaction and focus |
| `focused` | boolean | `false` | Read-only — reflects current focus state |
| `tabIndex` | number | — | Tab order control |

## Slots

| Slot | Purpose |
|------|---------|
| `gradient` | Custom gradient element representing the range of selectable color values |

## Events

| Event | Description |
|-------|-------------|
| `input` | Fires continuously as the slider moves during interaction |
| `change` | Fires when the user commits a value change (releases drag, presses key) |

## Keyboard navigation

| Key | Action |
|-----|--------|
| Arrow Left / Right (horizontal) | Move by 1× `step` |
| Arrow Up / Down (vertical) | Move by 1× `step` |
| Shift + Arrow keys | Move by 10× `step` |
| Page Up / Page Down | Move by 10% of total range |
| Home | Jump to minimum value |
| End | Jump to maximum value |

## Common patterns

### Hue slider (default, horizontal)
```html
<sp-color-slider></sp-color-slider>
```

### Vertical orientation
```html
<sp-color-slider vertical></sp-color-slider>
```

### Initialized with a color
```html
<sp-color-slider color="#3d6dd1"></sp-color-slider>
```

### Custom accessible label (when used for a channel other than hue)
```html
<sp-color-slider label="Opacity"></sp-color-slider>
```

### Listening for changes
```js
const slider = document.querySelector('sp-color-slider');
slider.addEventListener('input', (e) => {
  console.log('Live value:', e.target.value);  // degrees 0–360
});
slider.addEventListener('change', (e) => {
  console.log('Committed value:', e.target.value);
});
```

### Custom gradient (for non-hue channels)
```html
<sp-color-slider label="Opacity">
  <div
    slot="gradient"
    style="width:100%;height:100%;background:linear-gradient(to right, transparent, #ff0000);"
  ></div>
</sp-color-slider>
```

### Disabled
```html
<sp-color-slider disabled color="#ff0000"></sp-color-slider>
```

## Import

```js
import '@spectrum-web-components/color-slider/sp-color-slider.js';
```

## Accessibility

- Implemented on top of a native `<input type="range">` with implicit `role="slider"`
- Screen readers announce the label and current value (e.g., "Color hue slider, 180 degrees")
- The default `label` is `'hue'`; always customize this attribute when the slider controls a different channel
- Full keyboard navigation is built in

## Gotchas

- **Default label is `'hue'`** — if you repurpose the slider for opacity, saturation, or any other channel, set `label` explicitly to avoid misleading screen reader announcements
- **Color format preservation**: the `color` property returns a value in the same format it was set. `rgb(...)` in → `rgb(...)` out.
- **HSL/HSV edge cases**: when lightness (HSL) or value (HSV) is `0` or `1`, hue and saturation may not round-trip correctly. This is inherent to those color model representations.
- **Hue range only by default**: the built-in gradient covers 0–360 hue degrees. For other channels (opacity, saturation) you must supply a custom gradient via the `gradient` slot and interpret `value` accordingly.
- **`value` vs `color`**: `value` is a raw number (e.g., `180`); `color` is a full color string. Use `value` when you only need the channel position; use `color` when you need the full color object.
