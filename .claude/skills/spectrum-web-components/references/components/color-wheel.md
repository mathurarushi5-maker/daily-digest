# sp-color-wheel

**Package:** `@spectrum-web-components/color-wheel`
**Element:** `<sp-color-wheel>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/color-wheel--docs

## When to use

Use `sp-color-wheel` to let users visually select the **hue** of a color by rotating a thumb around a circular track. It is a spatial, gestural alternative to `sp-color-slider` for hue selection and is the standard hue input in full-featured color pickers.

Pair it with `sp-color-area` (saturation + lightness) to compose a complete color picker. When vertical/horizontal layout is needed over a circular one, use `sp-color-slider` instead.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `color` | `ColorTypes` | — | Current color value; accepts hex, RGB/RGBA, HSL/HSLA, HSV/HSVA, named colors |
| `value` | number | — | Hue angle in degrees (0–360) |
| `step` | number | `1` | Keyboard navigation increment in degrees |
| `label` | string | `'hue'` | Accessible label for screen readers |
| `disabled` | boolean | `false` | Prevents interaction and focus |
| `focused` | boolean | `false` | Read-only — reflects current focus state |
| `tabIndex` | number | — | Tab order control |
| `dir` | string | — | Set `dir="rtl"` for right-to-left layout support |

## Slots

| Slot | Purpose |
|------|---------|
| `gradient` | **Deprecated and non-functional.** Do not use. |

## Events

| Event | Description |
|-------|-------------|
| `input` | Fires continuously as the wheel rotates during interaction |
| `change` | Fires when the user commits a hue value (releases drag, presses key) |

## Keyboard navigation

| Key | Action |
|-----|--------|
| Arrow Left / Down | Decrease hue by `step` (respects `dir="rtl"` for Left/Right) |
| Arrow Right / Up | Increase hue by `step` |
| Shift + Arrow keys | Move by 10× `step` |

## Common patterns

### Basic hue wheel
```html
<sp-color-wheel></sp-color-wheel>
```

### Initialized with a color
```html
<sp-color-wheel color="#7277b5"></sp-color-wheel>
```

### Larger step for coarser keyboard navigation
```html
<sp-color-wheel step="10"></sp-color-wheel>
```

### Custom size
```html
<sp-color-wheel style="width: 300px; height: 300px;"></sp-color-wheel>
```

### Composed with a color area
```html
<sp-color-wheel
  id="wheel"
  @input=${({ target }) => {
    area.hue = target.value;
  }}
></sp-color-wheel>
<sp-color-area id="area" hue="0"></sp-color-area>
```

### Listening for committed changes
```js
const wheel = document.querySelector('sp-color-wheel');
wheel.addEventListener('change', (e) => {
  console.log('Hue selected:', e.target.value); // 0–360
});
```

### Disabled
```html
<sp-color-wheel disabled color="#ff0000"></sp-color-wheel>
```

## Import

```js
import '@spectrum-web-components/color-wheel/sp-color-wheel.js';
```

## Sizing

- Default size is **192px × 192px**
- Override with inline styles: `style="width: 300px; height: 300px;"`
- CSS custom properties: `--mod-colorwheel-width` and `--mod-colorwheel-height`
- Always keep width and height equal to maintain a circular shape

## Accessibility

- Implemented on top of a native `<input type="range">` with implicit `role="slider"`
- Screen readers announce the current hue in degrees with locale-aware formatting
- The default `label` is `'hue'`; customize if needed for localization
- Full keyboard navigation is built in with RTL support
- Touch and pointer interactions are fully supported

## Gotchas

- **`gradient` slot is deprecated**: the custom gradient slot no longer works. Do not attempt to replace the wheel's visual appearance via slot.
- **Color format preservation**: the `color` property returns the value in the same format it was set. Pass `hsl(...)` and you get `hsl(...)` back.
- **HSL/HSV edge cases**: when lightness (HSL) or value (HSV) is `0` or `1`, hue and saturation may not round-trip correctly. This is inherent to those color model representations, not a bug.
- **`value` vs `color`**: `value` exposes the raw hue in degrees (0–360); `color` is the full color string. Use `value` to drive an `sp-color-area`'s `hue` attribute.
- **Equal dimensions required**: setting unequal width/height produces an elliptical shape, which is incorrect — always keep them equal.
