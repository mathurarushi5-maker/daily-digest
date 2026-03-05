# sp-action-bar

**Package:** `@spectrum-web-components/action-bar`
**Element:** `<sp-action-bar>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/action-bar--docs

## When to use

A contextual toolbar that appears when items are selected (e.g., rows in a table, files in a grid). It floats above the content and presents bulk actions for the selection.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `open` | boolean | `false` | Controls visibility |
| `emphasized` | boolean | `false` | Additional visual emphasis |
| `flexible` | boolean | `false` | Sizes bar to content width instead of full width |
| `variant` | `sticky` \| `fixed` | — | Positioning behavior |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Action buttons and content |

## Events

| Event | When |
|-------|------|
| `close` | Bar closes (cancelable) |

## Common patterns

### Basic action bar (table row selection)
```html
<sp-action-bar open>
  <sp-checkbox slot="start" indeterminate>2 selected</sp-checkbox>
  <sp-action-button label="Share">
    <sp-icon-share slot="icon"></sp-icon-share>
  </sp-action-button>
  <sp-action-button label="Move">
    <sp-icon-move slot="icon"></sp-icon-move>
  </sp-action-button>
  <sp-divider vertical size="s"></sp-divider>
  <sp-action-button label="Delete">
    <sp-icon-delete slot="icon"></sp-icon-delete>
  </sp-action-button>
</sp-action-bar>
```

### Emphasized
```html
<sp-action-bar open emphasized>
  <sp-action-button>Edit</sp-action-button>
  <sp-action-button>Download</sp-action-button>
  <sp-action-button>Delete</sp-action-button>
</sp-action-bar>
```

### Sticky (stays in view while scrolling)
```html
<sp-action-bar open variant="sticky">
  <sp-action-button>Bulk action</sp-action-button>
</sp-action-bar>
```

### Show/hide based on selection
```js
const actionBar = document.querySelector('sp-action-bar');
table.addEventListener('change', (e) => {
  actionBar.open = e.target.selected.length > 0;
});
```

## Accessibility

- The action bar should appear and receive focus when a selection is made — don't just show it silently
- Use descriptive labels on all icon-only buttons within the bar
- The `close` event is cancelable if you need to confirm before hiding

## Gotchas

- `sp-action-bar` controls its own visibility via `open` — it does not automatically show/hide based on selection state; you must manage `open` in response to selection events
- `variant="sticky"` positions the bar relative to its scroll container; `variant="fixed"` positions relative to the viewport
- `flexible` is useful when you want the bar to be narrower than the full width, e.g., centered over a grid
