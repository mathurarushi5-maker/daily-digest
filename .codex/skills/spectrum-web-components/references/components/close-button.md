# sp-close-button

**Package:** `@spectrum-web-components/button`
**Element:** `<sp-close-button>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/close-button--docs

## When to use

Use `sp-close-button` to dismiss a UI surface: modals, dialogs, popovers, toasts, banners, or panels. It renders as an icon-only button with a dedicated close (X) icon. It signals "close/dismiss this container" rather than "clear this value."

Distinct from `sp-clear-button`, which clears form field content, and `sp-action-button`, which is for general toolbar actions.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `label` | string | — | Accessible name for screen readers — required when no visible text is provided |
| `disabled` | boolean | `false` | Prevents interaction and focus |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `static-color` | `'black'` \| `'white'` | — | For use on colored or image backgrounds |
| `active` | boolean | `false` | Active/pressed state |
| `autofocus` | boolean | — | Receives focus when the containing surface opens |
| `type` | `button` \| `submit` \| `reset` | `button` | |
| `href` | string | — | Renders as `<a>` when set |
| `target` | `_blank` \| `_parent` \| `_self` \| `_top` | — | Use with `href` |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Accessible label text; visually hidden but read by screen readers |
| `icon` | Icon element (the close icon is rendered by default; rarely overridden) |

## Events

Standard DOM button events (`click`, etc.) — no custom events defined.

## Common patterns

### Basic usage (text in default slot)
```html
<sp-close-button>Close</sp-close-button>
```

### With label attribute (icon-only, accessible)
```html
<sp-close-button label="Close dialog"></sp-close-button>
```

### Sizes
```html
<sp-close-button size="s" label="Close"></sp-close-button>
<sp-close-button size="m" label="Close"></sp-close-button>
<sp-close-button size="l" label="Close"></sp-close-button>
<sp-close-button size="xl" label="Close"></sp-close-button>
```

### On a dark background
```html
<div style="background: var(--spectrum-gray-900); padding: 1rem;">
  <sp-close-button static-color="white" label="Close panel"></sp-close-button>
</div>
```

### With autofocus inside a popover
```html
<sp-button id="trigger">Open</sp-button>
<sp-overlay trigger="trigger@click" placement="bottom">
  <sp-popover>
    <sp-close-button autofocus label="Close popover"></sp-close-button>
    <!-- popover content -->
  </sp-popover>
</sp-overlay>
```

### Disabled state
```html
<sp-close-button disabled label="Close"></sp-close-button>
```

## Import

```js
import '@spectrum-web-components/button/sp-close-button.js';
```

## Accessibility

- Provide either visible text in the default slot or a `label` attribute — at least one is required for a valid accessible name
- Text placed in the default slot is **visually hidden** but announced by screen readers
- Use `autofocus` when the button should receive focus immediately upon the surface opening (e.g., inside a modal or popover) to support keyboard-first interactions
- `static-color` ensures sufficient color contrast on non-white backgrounds without requiring custom CSS

## Gotchas

- `sp-close-button` and `sp-clear-button` both render an X icon but have different semantic roles — do not substitute one for the other
- Lives in the `@spectrum-web-components/button` package alongside `sp-button`, `sp-clear-button`, and `sp-action-button`
- Unlike `sp-clear-button`, `sp-close-button` supports both `'black'` and `'white'` for `static-color` (clear-button only supports `'white'`)
- Setting `href` converts the element to an `<a>` tag; `type="submit"` has no effect in that case
