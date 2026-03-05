# sp-status-light

**Package:** `@spectrum-web-components/status-light`
**Element:** `<sp-status-light>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/status-light--docs

## When to use

A colored dot with a label indicating the current state of a system, process, or entity. Use for live/real-time status indicators — server health, connection state, workflow stage.

Don't use status-light for static categories or tags — use `sp-badge` instead.

See also: [badge.md](./badge.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `variant` | see below | `info` | Semantic or non-semantic color |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `disabled` | boolean | `false` | |

## Variants

**Semantic:**
| Variant | Meaning |
|---------|---------|
| `positive` | Healthy, active, online, success |
| `negative` | Error, offline, failed |
| `notice` | Warning, degraded, attention needed |
| `info` | Neutral status, informational |
| `neutral` | Unknown or default |

**Non-semantic (for visual categorization):**
`yellow`, `fuchsia`, `indigo`, `seafoam`, `chartreuse`, `magenta`, `celery`, `purple`, `cyan`

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Status label text |

## Common patterns

### Basic status indicators
```html
<sp-status-light variant="positive">Active</sp-status-light>
<sp-status-light variant="negative">Offline</sp-status-light>
<sp-status-light variant="notice">Degraded</sp-status-light>
<sp-status-light variant="info">Idle</sp-status-light>
```

### Server/service health list
```html
<ul style="list-style: none; padding: 0;">
  <li><sp-status-light variant="positive">API server</sp-status-light></li>
  <li><sp-status-light variant="positive">Database</sp-status-light></li>
  <li><sp-status-light variant="notice">Cache</sp-status-light></li>
  <li><sp-status-light variant="negative">CDN</sp-status-light></li>
</ul>
```

### Disabled state
```html
<sp-status-light variant="positive" disabled>Service (unavailable)</sp-status-light>
```

## Accessibility

- The label (slot content) is the accessible name — **always provide it**
- Never convey meaning through color alone — the text label must communicate the status
- `disabled` sets `aria-disabled="true"`

## Gotchas

- `sp-status-light` is purely informational and non-interactive — don't try to make it clickable
- Non-semantic variants (colors like `indigo`, `purple`) have no inherent meaning — only use them for visual categorization where the label carries the meaning
