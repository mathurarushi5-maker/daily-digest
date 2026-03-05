# sp-swatch-group

**Package:** `@spectrum-web-components/swatch`
**Element:** `<sp-swatch-group>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/swatch-group--docs

## When to use

Group related `sp-swatch` elements that share a selection relationship — color palettes, theme pickers, fill/stroke panels. The group manages selection state, keyboard navigation (roving tabindex), and ARIA roles automatically.

See also: [swatch.md](./swatch.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `selects` | `'single'` \| `'multiple'` \| `undefined` | — | Selection behavior; if unset, clicks do not persist selection |
| `border` | `'light'` \| `'none'` \| `undefined` | — | Propagated to all child swatches |
| `rounding` | `'none'` \| `'full'` \| `undefined` | — | Propagated to all child swatches |
| `shape` | `'rectangle'` \| `undefined` | — | Propagated to all child swatches |
| `size` | `'xs'` \| `'s'` \| `'m'` \| `'l'` | — | Propagated to all child swatches |
| `density` | `'compact'` \| `'spacious'` \| `undefined` | — | Spacing between swatches (group layout only) |

## Properties (JS only)

| Property | Type | Description |
|----------|------|-------------|
| `selected` | `string[]` | Get/set selected `value`s; does not fire `change` event when set programmatically |

## Events

| Event | Cancelable | Description |
|-------|-----------|-------------|
| `change` | Yes | Fired when selection changes; `preventDefault()` blocks the update |

## ARIA role mapping

| `selects` | Group role | Swatch role |
|-----------|------------|-------------|
| `'single'` | `radiogroup` | `radio` |
| `'multiple'` | `group` | `checkbox` |
| `undefined` | (none) | `button` |

## Common patterns

### Single selection (radio behavior)

```html
<sp-swatch-group selects="single" aria-label="Choose a fill color">
  <sp-swatch color="#e63946" value="red"   label="Red"></sp-swatch>
  <sp-swatch color="#457b9d" value="blue"  label="Blue" selected></sp-swatch>
  <sp-swatch color="#2a9d8f" value="teal"  label="Teal"></sp-swatch>
</sp-swatch-group>
```

### Multiple selection (checkbox behavior)

```html
<sp-swatch-group selects="multiple" aria-label="Select colors to tag">
  <sp-swatch color="#e63946" value="red"    label="Red"    selected></sp-swatch>
  <sp-swatch color="#457b9d" value="blue"   label="Blue"   selected></sp-swatch>
  <sp-swatch color="#2a9d8f" value="teal"   label="Teal"></sp-swatch>
</sp-swatch-group>
```

### Compact with shared styling

```html
<sp-swatch-group
  selects="single"
  density="compact"
  shape="rectangle"
  rounding="full"
  size="l"
  border="light"
  aria-label="Theme color"
>
  <sp-swatch color="white"   value="white"   label="White"></sp-swatch>
  <sp-swatch color="#1d1d1d" value="black"   label="Black"></sp-swatch>
  <sp-swatch nothing         value="none"    label="None"></sp-swatch>
</sp-swatch-group>
```

### Reading selected values

```js
const group = document.getElementById('palette');
group.addEventListener('change', () => {
  console.log('selected:', group.selected); // array of value strings
});
```

### Setting programmatically

```js
group.selected = ['red', 'teal']; // does NOT fire change event
```

## Accessibility

- Always add `aria-label` or `aria-labelledby` to the group element
- The group uses a roving tabindex: the selected (or first, if none selected) swatch gets `tabindex="0"`, others get `tabindex="-1"`
- Arrow keys navigate between swatches within the group

## Gotchas

- `sp-swatch` and `sp-swatch-group` are in the same npm package but **different entry points** — import both:
  ```js
  import '@spectrum-web-components/swatch/sp-swatch.js';
  import '@spectrum-web-components/swatch/sp-swatch-group.js';
  ```
- Group-level attributes (`size`, `shape`, `rounding`, `border`) override individual swatch attributes
- When `selects` is **not set**, swatch clicks still fire but the group **prevents default** — selection does not persist; always set `selects` to enable interactive selection
- Programmatically setting `group.selected` does not fire the `change` event
- `density` only affects group-level spacing; it is not propagated to child swatches
