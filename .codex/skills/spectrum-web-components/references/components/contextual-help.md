# sp-contextual-help

**Package:** `@spectrum-web-components/contextual-help`
**Element:** `<sp-contextual-help>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/contextual-help--docs

## When to use

An inline help icon that opens a small popover with contextual information about a nearby field or concept. Place it adjacent to a form field label or beside a complex option to explain it without cluttering the UI.

For longer explanations that need their own space, use a dedicated help section or documentation link.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `variant` | `info` \| `help` | `info` | Icon style: ℹ vs ? |
| `label` | string | `'Information'` / `'Help'` | Accessible name for the trigger button |
| `placement` | string | `bottom-start` | Popover position |
| `offset` | number | `0` | Distance from trigger |
| `open` | boolean | `false` | Controls visibility |

## Slots

| Slot | Purpose |
|------|---------|
| `heading` | Popover title (use `<h2>`–`<h6>`) |
| *(default)* | Explanatory body text |
| `link` | Optional link to further documentation |

## Events

| Event | When |
|-------|------|
| `sp-open` | Popover opens |
| `sp-closed` | Popover closes |

## Common patterns

### Next to a form field label
```html
<div style="display: flex; align-items: center; gap: 0.25rem;">
  <sp-field-label for="api-key">API key</sp-field-label>
  <sp-contextual-help variant="info">
    <h2 slot="heading">API key</h2>
    Your API key authenticates requests. Keep it private and rotate it if compromised.
    <sp-link slot="link" href="/docs/api-keys">Learn more</sp-link>
  </sp-contextual-help>
</div>
<sp-textfield id="api-key" type="password"></sp-textfield>
```

### Help variant (? icon)
```html
<sp-contextual-help variant="help" label="Help with permissions">
  <h2 slot="heading">Permission levels</h2>
  Viewer can read content. Editor can modify. Admin has full access including billing.
</sp-contextual-help>
```

### Custom placement
```html
<sp-contextual-help placement="top-start">
  <h2 slot="heading">Conversion tracking</h2>
  A conversion is counted when a user completes the defined goal action.
</sp-contextual-help>
```

## Accessibility

- The trigger button's accessible name defaults to "Information" (info) or "Help" (help) — override with `label` if the context requires more specificity (e.g., "Help with billing address")
- The `heading` slot should use a semantic heading element (`<h2>`–`<h6>`)
- Popover content should be concise — not a substitute for full documentation

## Gotchas

- `sp-contextual-help` manages its own open/close state (it's self-contained) — no `overlay-trigger` needed
- The popover content should not contain interactive controls beyond the optional link — it's informational only
- Place it visually close to what it explains — users won't find it if it's far from the relevant element
