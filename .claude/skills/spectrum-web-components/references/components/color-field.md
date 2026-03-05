# sp-color-field

**Package:** `@spectrum-web-components/color-field`
**Element:** `<sp-color-field>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/color-field--docs

## When to use

Use `sp-color-field` when users need to **type in a color value directly** (hex code, RGB, HSL, etc.). It is a text input with built-in color value parsing and optional visual color preview swatch. It can stand alone or be combined with visual color pickers (`sp-color-wheel`, `sp-color-area`) to provide both direct text entry and graphical selection.

Do not use it as the sole color input for users who are likely to have difficulty with color format strings — in those cases, pair it with a visual picker or rely on the visual picker alone.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `value` | string \| number | — | The current color value (string in whatever format was entered/set) |
| `view-color` | boolean | `false` | Shows a color swatch preview inside the field |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `disabled` | boolean | `false` | Prevents interaction and focus |
| `readonly` | boolean | `false` | Displays value but prevents editing |
| `quiet` | boolean | `false` | Subtle appearance without visible background |
| `invalid` | boolean | `false` | Marks the field as invalid |
| `valid` | boolean | `false` | Marks the field as valid |
| `required` | boolean | `false` | Field must contain a value before form submission |
| `placeholder` | string | `''` | Placeholder text when the field is empty |
| `label` | string | `''` | ARIA label for the input control |
| `autocomplete` | string | — | Standard HTML autocomplete hint |
| `maxlength` | number | — | Maximum number of characters allowed |
| `minlength` | number | — | Minimum number of characters required |
| `tabIndex` | number | — | Tab order control |

## Slots

No named slots. `sp-color-field` is a self-contained input element.

## Events

| Event | Description |
|-------|-------------|
| `input` | Fires on every keystroke as the value changes |
| `change` | Fires when the user commits a value change (blur, Enter) |

## Supported color formats

| Format | Example |
|--------|---------|
| HEX (6-digit) | `#ff0000` |
| HEX (3-digit shorthand) | `#f00` → expanded to `#ff0000` |
| HEX (8-digit with alpha) | `#ff0000cc` |
| RGB | `rgb(255, 0, 0)` |
| RGBA | `rgba(255, 0, 0, 0.5)` |
| HSL | `hsl(0, 100%, 50%)` |
| HSLA | `hsla(0, 100%, 50%, 0.5)` |
| HSV | `hsv(0, 100%, 100%)` |
| Named colors | `red`, `rebeccapurple` |

## Common patterns

### Basic
```html
<sp-color-field label="Color" value="#ffff00"></sp-color-field>
```

### With visual color swatch
```html
<sp-color-field label="Background color" view-color value="#3d6dd1"></sp-color-field>
```

### Quiet variant
```html
<sp-color-field quiet label="Color" value="#ff0000"></sp-color-field>
```

### Sizes
```html
<sp-color-field size="s" label="Color"></sp-color-field>
<sp-color-field size="m" label="Color"></sp-color-field>
<sp-color-field size="l" label="Color"></sp-color-field>
<sp-color-field size="xl" label="Color"></sp-color-field>
```

### Validation states
```html
<sp-color-field valid value="#00ff00" label="Color"></sp-color-field>
<sp-color-field invalid value="notacolor" label="Color"></sp-color-field>
```

### Read-only
```html
<sp-color-field readonly value="#ff0000" label="Current color"></sp-color-field>
```

### Listening for changes
```js
const field = document.querySelector('sp-color-field');

field.addEventListener('input', (e) => {
  console.log('Live input:', e.target.value);
});

field.addEventListener('change', (e) => {
  console.log('Committed value:', e.target.value);
});
```

### Paired with a color wheel
```html
<sp-color-wheel
  id="wheel"
  @change=${({ target }) => {
    field.value = target.color;
  }}
></sp-color-wheel>
<sp-color-field
  id="field"
  view-color
  label="Hex value"
  @change=${({ target }) => {
    wheel.color = target.value;
  }}
></sp-color-field>
```

## Import

```js
import '@spectrum-web-components/color-field/sp-color-field.js';
```

## Accessibility

- Focus management is delegated to the underlying text input element
- Provide a `label` attribute or an associated `<sp-field-label>` for all instances — the component does not render a visible label on its own
- Screen reader announcements cover value changes and validation state transitions
- `view-color` swatch is decorative; the accessible name comes from `label`, not the swatch
- Designed for use by users with color vision deficiencies — accepting multiple text formats means users can work in whichever format is familiar to them

## Gotchas

- **Invalid color input is silently rejected**: if the user types an unrecognized color string and blurs, the field does not update `value` to that string — it reverts or leaves the previous valid value. No automatic error state is set; you must validate and set `invalid` yourself.
- **Shorthand HEX is expanded**: `#f00` is stored and returned as `#ff0000` — do not rely on short-form hex being preserved
- **Color format is preserved for valid formats**: if you set `value` to `rgb(255, 0, 0)`, the `change` event returns the same `rgb(...)` string, not a hex equivalent
- **Uses Color.js internally**: migrated to Color.js in v1.2.0; format parsing and normalization behavior follows that library's rules
- **No built-in label**: unlike `sp-textfield`, `sp-color-field` does not render a label element from any slot — always pair it with `sp-field-label` or set `label` attribute for accessible naming
