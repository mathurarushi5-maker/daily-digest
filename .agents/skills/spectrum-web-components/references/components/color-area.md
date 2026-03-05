# sp-color-area

**Package:** `@spectrum-web-components/color-area`
**Element:** `<sp-color-area>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/color-area--docs

## When to use

Use `sp-color-area` to let users visually select two color properties simultaneously — typically **saturation** (X axis) and **luminosity/brightness** (Y axis) — within a fixed hue. It is almost always used alongside `sp-color-wheel` or `sp-color-slider` to form a complete color picker: the wheel/slider sets the hue, and the area lets users dial in saturation and lightness.

Do not use it as a standalone picker in contexts where users only need to pick from a predefined palette; use `sp-swatch` or a menu-based color picker instead.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `color` | `ColorTypes` | — | Current color value; accepts hex, RGB/RGBA, HSL/HSLA, HSV/HSVA, named colors |
| `hue` | number | — | Base hue (0–360 degrees); sets the background gradient of the area |
| `x` | number | — | X-axis position (0–1); represents saturation |
| `y` | number | — | Y-axis position (0–1); represents luminosity |
| `step` | number | `0.01` | Keyboard navigation increment (0–1 scale) |
| `label-x` | string | `'saturation'` | Accessible label for the X axis |
| `label-y` | string | `'luminosity'` | Accessible label for the Y axis |
| `disabled` | boolean | `false` | Disables interaction while preserving layout |
| `focused` | boolean | `false` | Read-only — reflects current focus state |
| `dir` | string | — | Set `dir="rtl"` for right-to-left layout support |

## Slots

| Slot | Purpose |
|------|---------|
| `gradient` | Replace the default color gradient with a custom element |

## Events

| Event | Description |
|-------|-------------|
| `input` | Fires continuously as the color value changes during drag/interaction |
| `change` | Fires when the user commits a color value change (releases drag, presses key) |

## Keyboard navigation

| Key | Action |
|-----|--------|
| Arrow keys | Move by 1× `step` |
| Shift + Arrow keys | Move by 5× `step` |
| Page Up / Page Down | Move 10× `step` vertically |
| Home / End | Move 10× `step` horizontally |

## Common patterns

### Basic with a fixed hue
```html
<sp-color-area hue="240"></sp-color-area>
```

### Synced with a color wheel
```html
<sp-color-wheel
  id="wheel"
  @input=${(e) => { area.hue = e.target.value; }}
></sp-color-wheel>
<sp-color-area id="area" hue="0"></sp-color-area>
```

### Initialized with a specific color
```html
<sp-color-area color="#3d6dd1"></sp-color-area>
```

### Custom size
```html
<sp-color-area style="width: 72px; height: 72px;"></sp-color-area>
```

### Custom axis labels (for localization or alternate color models)
```html
<sp-color-area label-x="Intensity" label-y="Brightness"></sp-color-area>
```

### Custom gradient slot
```html
<sp-color-area>
  <div slot="gradient" style="width:100%;height:100%;background:linear-gradient(...)"></div>
</sp-color-area>
```

### Disabled
```html
<sp-color-area disabled color="#ff0000"></sp-color-area>
```

## Import

```js
import '@spectrum-web-components/color-area/sp-color-area.js';
```

## Accessibility

- Rendered with a 2D slider role (`role="slider"` on each axis) and full ARIA attributes for screen reader support
- The X and Y axes each have their own label, customizable via `label-x` and `label-y` — translate these for localized UIs
- On desktop, the component is announced as a "2D slider"
- Mobile screen reader behavior is optimized per platform (Android/iOS) with specialized focus handling — pointer-based focus is suppressed to avoid double-announcing on touch devices
- Full keyboard navigation is built in (arrow keys, shift-arrow, page up/down, home/end)

## Gotchas

- **Color format is preserved**: if you set `color` using `rgb(...)`, `change` and `input` events will return an `rgb(...)` value. If you need a specific format out, set the color in that format in.
- **HSL/HSV edge cases**: when lightness (HSL) or value (HSV) is `0` or `1`, hue and saturation information may not be preserved on round-trip. This is a limitation of those color models, not a bug.
- **`hue` vs `color`**: `hue` sets the background gradient independently of the current color value. When composing with a color wheel, you must sync `hue` to the wheel's current value manually.
- **`step` tuning**: smaller step values (`0.001`–`0.01`) give finer keyboard precision but require more key presses to traverse the full range; larger values (`0.05`–`0.1`) enable faster navigation at the cost of precision.
- **Mobile focus**: `focused` state behaves differently on touch — this is intentional to prevent erroneous screen reader announcements on drag interactions.
