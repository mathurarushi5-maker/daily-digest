# sp-infield-button

**Package:** `@spectrum-web-components/infield-button`
**Element:** `<sp-infield-button>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/infield-button--docs

## When to use

Use `sp-infield-button` when composing complex form fields that need button functionality visually attached to an input. It is not a standalone button — it is a sub-component designed to pair with text fields, number fields, or other form controls to deliver enhanced capabilities (e.g., increment/decrement steppers, search triggers, clear actions attached to an input).

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `inline` | `'start'` \| `'end'` | — | Positions button horizontally relative to the associated field |
| `block` | `'start'` \| `'end'` | — | Positions button vertically; use for stacked stepper pairs |
| `active` | boolean | `false` | Marks button as currently active |
| `quiet` | boolean | `false` | Reduces visual prominence |
| `disabled` | boolean | `false` | Prevents interaction and dims appearance |
| `size` | `s` \| `m` \| `l` \| `xl` | — | Must match the size of the associated field |
| `label` | string | — | **Required for icon-only usage** — sets `aria-label` |
| `type` | `button` \| `submit` \| `reset` | `button` | |
| `href` | string | — | Renders as `<a>` when set |
| `target` | `_blank` \| `_parent` \| `_self` \| `_top` | — | Use with `href` |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Button label text (rarely used; most uses are icon-only) |
| `icon` | Icon element placed inside the button |

## Events

Standard DOM button events (`click`, etc.) — no custom events defined.

## Common patterns

### Inline button attached to a text field (right side)
```html
<sp-textfield label="Search" size="m">
  <sp-infield-button slot="button" inline="end" label="Search" size="m">
    <sp-icon-search></sp-icon-search>
  </sp-infield-button>
</sp-textfield>
```

### Stacked stepper buttons (increment / decrement)
```html
<sp-number-field label="Quantity" size="m">
  <sp-infield-button slot="button-increment" block="start" label="Increment" size="m">
    <sp-icon-add size="xxs"></sp-icon-add>
  </sp-infield-button>
  <sp-infield-button slot="button-decrement" block="end" label="Decrement" size="m">
    <sp-icon-remove size="xxs"></sp-icon-remove>
  </sp-infield-button>
</sp-number-field>
```

### Quiet variant
```html
<sp-infield-button quiet inline="end" label="Clear" size="m">
  <sp-icon-close size="s"></sp-icon-close>
</sp-infield-button>
```

## Accessibility

- Always provide a `label` attribute when the button contains only an icon — it becomes the `aria-label`
- Match the `size` of the infield button to the associated field for correct visual alignment
- `tabIndex` is supported for keyboard navigation ordering

## Gotchas

- `sp-infield-button` is a **sub-component**, not a standalone button. It is placed into named slots of parent field components (`sp-textfield`, `sp-number-field`, etc.) — it renders oddly in isolation
- `inline` and `block` are mutually exclusive positioning modes: use `inline` for side-by-side layouts and `block` for stacked stepper pairs
- Size must match the parent field's size manually — there is no automatic size inheritance
- The `quiet` variant significantly reduces borders and background, which can affect hit target visibility; use with care in dense UIs
