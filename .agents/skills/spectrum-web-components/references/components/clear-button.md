# sp-clear-button

**Package:** `@spectrum-web-components/button`
**Element:** `<sp-clear-button>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/clear-button--docs

## When to use

Use `sp-clear-button` to provide a one-tap affordance for clearing the value of a form field (search input, text field, tag, etc.). It renders as an icon-only button using the close/cross icon — no text is displayed. The visual design signals "erase the current value."

Distinct from `sp-close-button`, which is used to dismiss UI surfaces (modals, dialogs, popovers). `sp-clear-button` is for clearing data content.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `label` | string | — | **Required.** Sets `aria-label` — the button has no visible text |
| `disabled` | boolean | `false` | Prevents interaction and focus |
| `quiet` | boolean | `false` | Renders a subtler appearance without background |
| `static-color` | `'white'` | — | Use on dark or colored backgrounds |
| `active` | boolean | `false` | Active/pressed state |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `type` | `button` \| `submit` \| `reset` | `button` | |
| `href` | string | — | Renders as `<a>` when set |
| `target` | `_blank` \| `_parent` \| `_self` \| `_top` | — | Use with `href` |
| `variant` | `'overBackground'` | — | **Deprecated.** Use `static-color="white"` instead |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Not rendered visually — slot content is hidden |
| `icon` | Icon element (the close icon is rendered by default; rarely overridden) |

## Events

Standard DOM button events (`click`, etc.) — no custom events defined.

## Common patterns

### Basic clear button
```html
<sp-clear-button label="Clear"></sp-clear-button>
```

### Quiet variant
```html
<sp-clear-button quiet label="Clear search"></sp-clear-button>
```

### On a dark/colored background
```html
<div style="background: var(--spectrum-blue-900); padding: 1rem;">
  <sp-clear-button static-color="white" label="Clear"></sp-clear-button>
</div>
```

### Disabled state
```html
<sp-clear-button label="Clear" disabled></sp-clear-button>
```

### Inside a search field
```html
<sp-search>
  <sp-clear-button slot="button" label="Clear search"></sp-clear-button>
</sp-search>
```

## Import

```js
import '@spectrum-web-components/button/sp-clear-button.js';
```

## Accessibility

- The `label` attribute is **mandatory** — this is an icon-only button with no visible text, so the label provides the accessible name for screen readers
- The label is applied as `aria-label` on the underlying button element
- Do not rely on slot content for accessible naming — the default slot is not rendered visually

## Gotchas

- `variant="overBackground"` is **deprecated** since v1.8.0. Replace with `static-color="white"`
- Default slot content is **not visually rendered** — placing text in the default slot has no effect on appearance, only the icon is shown
- Lives in the `@spectrum-web-components/button` package alongside `sp-button`, `sp-close-button`, and `sp-action-button` — not its own package
