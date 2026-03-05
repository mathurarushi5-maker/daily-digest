# sp-action-group

**Package:** `@spectrum-web-components/action-group`
**Element:** `<sp-action-group>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/action-group--docs

## When to use

A container for a set of related `sp-action-button` elements in a toolbar. Manages layout, spacing, selection semantics (single/multiple), and ARIA roles for the group.

See also: [action-button.md](./action-button.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `label` | string | `''` | **Required** — accessible name for the group |
| `selects` | `single` \| `multiple` | — | Selection mode; omit for pure action toolbars |
| `selected` | string[] | — | Values of selected buttons (JS property) |
| `size` | `xs` \| `s` \| `m` \| `l` \| `xl` | `m` | Applied to all child buttons |
| `compact` | boolean | `false` | Merges buttons visually (no gap) |
| `quiet` | boolean | `false` | Reduces visual weight for all buttons |
| `emphasized` | boolean | `false` | Emphasizes styling for all buttons |
| `justified` | boolean | `false` | Stretches buttons to fill container |
| `vertical` | boolean | `false` | Stacks buttons vertically |
| `static-color` | `white` \| `black` | — | For colored backgrounds |

## Events

| Event | When |
|-------|------|
| `change` | Selection state changes (when `selects` is set) |

## Common patterns

### Pure toolbar (no selection)
```html
<sp-action-group label="Text formatting">
  <sp-action-button label="Bold">
    <sp-icon-text-bold slot="icon"></sp-icon-text-bold>
  </sp-action-button>
  <sp-action-button label="Italic">
    <sp-icon-text-italic slot="icon"></sp-icon-text-italic>
  </sp-action-button>
  <sp-action-button label="Underline">
    <sp-icon-text-underline slot="icon"></sp-icon-text-underline>
  </sp-action-button>
</sp-action-group>
```

### Single selection (radio-like)
```html
<sp-action-group label="Text alignment" selects="single">
  <sp-action-button value="left">Left</sp-action-button>
  <sp-action-button value="center" selected>Center</sp-action-button>
  <sp-action-button value="right">Right</sp-action-button>
</sp-action-group>
```

### Multiple selection (checkbox-like)
```html
<sp-action-group label="Text style" selects="multiple">
  <sp-action-button value="bold">Bold</sp-action-button>
  <sp-action-button value="italic" selected>Italic</sp-action-button>
  <sp-action-button value="underline">Underline</sp-action-button>
</sp-action-group>
```

### Compact (merged border)
```html
<sp-action-group label="View mode" selects="single" compact>
  <sp-action-button value="grid" selected label="Grid view">
    <sp-icon-grid slot="icon"></sp-icon-grid>
  </sp-action-button>
  <sp-action-button value="list" label="List view">
    <sp-icon-list slot="icon"></sp-icon-list>
  </sp-action-button>
</sp-action-group>
```

### Vertical group
```html
<sp-action-group label="Tools" vertical>
  <sp-action-button label="Select">
    <sp-icon-select slot="icon"></sp-icon-select>
  </sp-action-button>
  <sp-action-button label="Draw">
    <sp-icon-draw slot="icon"></sp-icon-draw>
  </sp-action-button>
</sp-action-group>
```

### Listening for selection
```js
const group = document.querySelector('sp-action-group');
group.addEventListener('change', (e) => {
  console.log('selected:', e.target.selected); // string[]
});
```

## Keyboard navigation

| Key | Action |
|-----|--------|
| **Tab / Shift+Tab** | Enter/exit the group |
| **← / →** | Move focus within the group (horizontal) |
| **↑ / ↓** | Move focus within the group (vertical) |
| **Enter / Space** | Activate focused button |

## Accessibility

- Without `selects`: renders as `role="toolbar"` — use `label` to name it
- With `selects="single"`: renders as `role="radiogroup"` — `label` is the group name
- With `selects="multiple"`: buttons use `aria-pressed` individually
- **Always provide `label`** — unlabeled toolbars and radiogroups are inaccessible
- When nesting multiple `sp-action-group` elements inside a toolbar, set `role="group"` or `role="presentation"` on inner groups to avoid redundant `role="toolbar"` nesting

## Gotchas

- `selected` is a JS property (array of strings), not an HTML attribute — set initial selection via `selected` attribute on individual `sp-action-button` elements
- `compact` visually merges buttons but does not change behavior or semantics
- `size` on the group overrides size on individual child buttons
