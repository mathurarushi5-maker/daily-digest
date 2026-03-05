# sp-button

**Package:** `@spectrum-web-components/button`
**Import:** `import '@spectrum-web-components/button/sp-button.js';`

## When to use

Primary call-to-action element. For toolbar-style or toggle actions, prefer `sp-action-button`.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `variant` | `accent` \| `primary` \| `secondary` \| `negative` | `accent` | Visual hierarchy |
| `treatment` | `fill` \| `outline` | `fill` | |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `disabled` | boolean | `false` | |
| `pending` | boolean | `false` | Shows spinner; 1s delay to avoid flash |
| `href` | string | — | Renders as `<a>` |
| `label` | string | — | **Required for icon-only buttons** |
| `static-color` | `black` \| `white` | — | For colored backgrounds |
| `quiet` | boolean | `false` | |
| `type` | `button` \| `submit` \| `reset` | `button` | |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Button label text |
| `icon` | Icon element |

## Patterns

```html
<!-- Standard hierarchy -->
<sp-button variant="accent">Save</sp-button>
<sp-button variant="primary">Submit</sp-button>
<sp-button variant="secondary" treatment="outline">Cancel</sp-button>
<sp-button variant="negative">Delete</sp-button>

<!-- Icon + label -->
<sp-button variant="accent">
  <sp-icon-add slot="icon"></sp-icon-add>
  Add item
</sp-button>

<!-- Icon only (must have label) -->
<sp-button variant="primary" label="Add item">
  <sp-icon-add slot="icon"></sp-icon-add>
</sp-button>

<!-- Pending -->
<sp-button variant="accent" pending>Saving...</sp-button>
```

## Accessibility

- Every button must have visible text OR a `label` attribute
- `pending` blocks clicks automatically; no need to also set `disabled`

## Gotchas

- `pending` has a 1-second delay before spinner appears
- Setting `href` changes element to `<a>`; `type="submit"` has no effect
- Use `sp-button-group` for spacing and wrapping
