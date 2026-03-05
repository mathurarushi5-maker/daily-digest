# sp-badge

**Package:** `@spectrum-web-components/badge`
**Element:** `<sp-badge>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/badge--docs

## When to use

A non-interactive label that communicates status, category, or metadata. Badges draw attention to a piece of information — they are not clickable.

Don't use badges for: actions, counts/notifications (use a separate numeric indicator), or primary content labels.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `variant` | see below | `informative` | Semantic or non-semantic color |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `fixed` | `inline-start` \| `inline-end` \| `block-start` \| `block-end` | — | Fixed position relative to parent (e.g., on a card) |

## Variants

**Semantic (preferred — convey meaning):**
| Variant | Meaning |
|---------|---------|
| `informative` | Neutral / informational (default) |
| `neutral` | Low-emphasis status |
| `positive` | Success, approved, active |
| `negative` | Error, rejected, critical |
| `notice` | Warning, attention needed |
| `accent` | Highlighted, featured |

**Non-semantic (decorative — use for categorization only):**
`seafoam`, `indigo`, `purple`, `fuchsia`, `magenta`, `yellow`, `gray`, `red`, `orange`, `chartreuse`, `celery`, `green`, `cyan`, `blue`

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Badge label text |
| `icon` | Leading icon |

## Common patterns

### Status badge
```html
<sp-badge variant="positive">Approved</sp-badge>
<sp-badge variant="negative">Rejected</sp-badge>
<sp-badge variant="notice">Pending review</sp-badge>
<sp-badge variant="informative">Draft</sp-badge>
```

### With icon
```html
<sp-badge variant="positive">
  <sp-icon-checkmark-circle slot="icon"></sp-icon-checkmark-circle>
  Verified
</sp-badge>
```

### Fixed on a card (e.g., "New" label)
```html
<sp-card style="position: relative;">
  <img slot="cover-photo" src="product.jpg" alt="Product" />
  <sp-badge fixed="block-start" variant="accent">New</sp-badge>
</sp-card>
```

### Categorization (non-semantic)
```html
<sp-badge variant="indigo">Design</sp-badge>
<sp-badge variant="purple">Engineering</sp-badge>
<sp-badge variant="seafoam">Marketing</sp-badge>
```

## Accessibility

- Badges are non-interactive — they don't receive focus
- Never convey meaning through color alone — the text label must be present
- If used as a status indicator alongside an icon, ensure the icon has an `aria-label` or the badge label is sufficiently descriptive
- Don't use badge for counts/numbers that change frequently — that pattern needs `role="status"` or live region behavior

## Gotchas

- `fixed` positions the badge relative to its nearest positioned ancestor — the parent needs `position: relative`
- Non-semantic color variants have no inherent meaning and should only be used for visual categorization (like tag colors in a label system)
