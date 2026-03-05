# sp-picker-button

**Package:** `@spectrum-web-components/picker-button`
**Element:** `<sp-picker-button>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/picker-button--docs

## When to use

`sp-picker-button` is a **sub-component**, primarily used as the trigger button within `sp-combobox` and similar composite picker patterns. It pairs a button affordance (with a chevron/arrow icon) with a text input to indicate that clicking it opens a dropdown or selection overlay.

Do not use it as a standalone button. Prefer `sp-picker` for a fully self-contained dropdown selector; reach for `sp-picker-button` only when building custom combobox or search-picker composites.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `position` | `'left'` \| `'right'` | `'right'` | Which side of the input the button appears on |
| `open` | boolean | `false` | Reflects the expanded/collapsed state of the associated menu |
| `invalid` | boolean | `false` | Triggers error styling (red border) |
| `quiet` | boolean | `false` | Reduces visual prominence |
| `rounded` | boolean | `false` | Applies deeply rounded corners (Express design system) |
| `disabled` | boolean | `false` | Prevents interaction and focus |
| `active` | boolean | `false` | Active/pressed state |
| `size` | `s` \| `m` \| `l` \| `xl` | — | |
| `label` | string | — | Accessible label for the button when no visible text is present |
| `type` | `button` \| `submit` \| `reset` | `button` | |
| `href` | string | — | Renders as `<a>` when set |
| `target` | `_blank` \| `_parent` \| `_self` \| `_top` | — | Use with `href` |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Button label text |
| `icon` | Custom icon at the start of the button |
| `label` | Label text (alternative to the default slot) |

## Events

Standard DOM button events (`click`, etc.) — no custom events defined. The parent composite component is responsible for toggling `open` and managing the associated menu lifecycle.

## Common patterns

### Basic usage with label slot
```html
<sp-picker-button>
  <span slot="label">All</span>
</sp-picker-button>
```

### With custom icon
```html
<sp-picker-button>
  <sp-icon-add slot="icon"></sp-icon-add>
  <span slot="label">Add</span>
</sp-picker-button>
```

### Left-positioned (for inputs where button precedes the field)
```html
<sp-picker-button position="left">
  <span slot="label">Category</span>
</sp-picker-button>
```

### Open state (dropdown is expanded)
```html
<sp-picker-button open>
  <span slot="label">All</span>
</sp-picker-button>
```

### Invalid state
```html
<sp-picker-button invalid>
  <span slot="label">Select</span>
</sp-picker-button>
```

### Quiet and rounded variants
```html
<sp-picker-button quiet><span slot="label">Filter</span></sp-picker-button>
<sp-picker-button rounded><span slot="label">Filter</span></sp-picker-button>
```

### Full accessible combobox pattern
```html
<sp-field-label for="search-input">Search by</sp-field-label>
<sp-textfield id="search-input"></sp-textfield>
<sp-picker-button
  aria-controls="search-menu"
  aria-expanded="false"
  aria-haspopup="menu"
  position="right"
>
  <span slot="label">All</span>
</sp-picker-button>
<sp-menu id="search-menu" role="menu">
  <!-- menu items -->
</sp-menu>
```

## Import

```js
import '@spectrum-web-components/picker-button/sp-picker-button.js';
```

## Accessibility

All three ARIA attributes are **required** when using `sp-picker-button` as a menu trigger:

- `aria-controls` — the `id` of the associated menu element
- `aria-haspopup="menu"` — indicates this button opens a menu
- `aria-expanded` — must be toggled to `"true"`/`"false"` as the menu opens and closes

Labeling: provide one of:
- Visible text via the `label` slot
- An `aria-label` attribute
- An `aria-labelledby` pointing to an external label element

Keyboard interactions expected by users:
- **Enter / Space** — opens menu, focuses first item
- **Down Arrow** — opens menu, focuses first item (optional enhancement)
- **Up Arrow** — opens menu, focuses last item (optional enhancement)

## Gotchas

- This is a **sub-component** — it is not intended for standalone use; it should always be composed alongside an input and a menu
- The `open` attribute is a **visual reflection only** — you must manage the actual overlay/menu open state in the parent component
- `rounded` is specific to the **Express design system** and has no effect in standard Spectrum
- ARIA attributes (`aria-controls`, `aria-haspopup`, `aria-expanded`) must be wired up manually when not using `sp-combobox` — they are not set automatically
- Default `position` is `'right'`; flip to `'left'` when the button precedes the input in the layout
