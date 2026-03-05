# sp-meter

**Package:** `@spectrum-web-components/meter`
**Element:** `<sp-meter>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/meter--docs

## When to use

Display a **known quantity within a known range** — storage usage, password strength, quota consumption. Unlike `sp-progress-bar`, a meter represents a static measurement, not an ongoing process.

Use `sp-progress-bar` for operations in progress. Use `sp-meter` for measured values at a point in time.

See also: [progress-bar.md](./progress-bar.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `progress` | number | `0` | Current value as a percentage (0–100) |
| `label` | string | `''` | Accessible label (also rendered visually) |
| `variant` | `positive` \| `notice` \| `negative` | — | Semantic color; default is informative (blue) |
| `side-label` | boolean | `false` | Place label beside the bar instead of above |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `static-color` | `white` | — | For use on colored backgrounds |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | Label text (alternative to `label` attribute) |

## Common patterns

### Storage usage
```html
<sp-meter progress="71" label="Storage used"></sp-meter>
```

### With semantic variant
```html
<sp-meter progress="90" variant="negative" label="Disk space">
  Disk space critical
</sp-meter>
<sp-meter progress="60" variant="notice" label="Memory usage"></sp-meter>
<sp-meter progress="30" variant="positive" label="CPU load"></sp-meter>
```

### Side label
```html
<sp-meter progress="45" side-label label="Quota used"></sp-meter>
```

### Password strength indicator
```html
<sp-meter progress="25" variant="negative" label="Password strength"></sp-meter>
<sp-meter progress="75" variant="notice" label="Password strength"></sp-meter>
<sp-meter progress="100" variant="positive" label="Password strength"></sp-meter>
```

## Accessibility

- Renders with `role="meter progressbar"` — screen readers announce value and range
- The `label` attribute (or slot content) is the accessible name — always provide one
- `aria-valuenow` is set from `progress`; min/max default to 0/100
- Never rely on color alone — always pair variant color with the label text

## Gotchas

- `progress` is 0–100 (percentage), not an arbitrary min/max — if your data is in different units, convert to percentage before passing
- The label is **also rendered visually** above the bar by default — don't set it to something internal like "meter-1"
- `sp-meter` has no `indeterminate` state — for unknown progress use `sp-progress-bar` with `indeterminate`
