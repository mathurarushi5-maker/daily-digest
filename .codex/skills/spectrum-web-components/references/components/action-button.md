# sp-action-button

**Package:** `@spectrum-web-components/action-button`
**Import:** `import '@spectrum-web-components/action-button/sp-action-button.js';`

## When to use

For toolbar-style actions, toggles, and icon-only controls. Not for primary CTAs (use `sp-button`).

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `size` | `xs` \| `s` \| `m` \| `l` \| `xl` | `m` | |
| `disabled` | boolean | `false` | |
| `selected` | boolean | `false` | Toggle state |
| `toggles` | boolean | `false` | Enables toggle behavior |
| `quiet` | boolean | `false` | No visible background |
| `emphasized` | boolean | `false` | Blue selected state |
| `hold-affordance` | boolean | `false` | Shows indicator for long-press |
| `label` | string | — | Required for icon-only |
| `static-color` | `black` \| `white` | — | |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Label text |
| `icon` | Icon element |

## Patterns

```html
<!-- Icon + label -->
<sp-action-button>
  <sp-icon-edit slot="icon"></sp-icon-edit>
  Edit
</sp-action-button>

<!-- Icon only (requires label) -->
<sp-action-button label="Edit">
  <sp-icon-edit slot="icon"></sp-icon-edit>
</sp-action-button>

<!-- Toggle -->
<sp-action-button toggles ?selected=${this._bold}
  @click=${() => { this._bold = !this._bold; }}>
  <sp-icon-text-bold slot="icon"></sp-icon-text-bold>
  Bold
</sp-action-button>

<!-- Quiet (toolbar) -->
<sp-action-button quiet label="More options">
  <sp-icon-more slot="icon"></sp-icon-more>
</sp-action-button>
```
