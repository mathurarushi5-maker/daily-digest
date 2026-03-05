# sp-progress-bar

**Package:** `@spectrum-web-components/progress-bar`
**Element:** `<sp-progress-bar>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/progress-bar--docs

## When to use

Show the progress of an ongoing operation — file uploads, form submissions, loading sequences. Use `indeterminate` when the completion time is unknown.

For measured values (not operations), use `sp-meter` instead.

See also: [meter.md](./meter.md), [progress-circle.md](./progress-circle.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `progress` | number | `0` | Completion percentage (0–100) |
| `label` | string | `''` | Accessible label and visible text |
| `indeterminate` | boolean | `false` | Animated bar for unknown duration |
| `side-label` | boolean | `false` | Place label beside bar |
| `size` | `s` \| `m` \| `l` \| `xl` | `m` | |
| `static-color` | `white` | — | For colored backgrounds |

## Common patterns

### Determinate (known progress)
```html
<sp-progress-bar label="Uploading file…" progress="58"></sp-progress-bar>
```

### Indeterminate (unknown duration)
```html
<sp-progress-bar label="Loading…" indeterminate></sp-progress-bar>
```

### Side label layout
```html
<sp-progress-bar label="Processing…" progress="33" side-label></sp-progress-bar>
```

### On a colored background
```html
<div style="background: var(--spectrum-blue-700); padding: 1rem;">
  <sp-progress-bar label="Saving…" progress="75" static-color="white"></sp-progress-bar>
</div>
```

### Updating progress dynamically
```js
const bar = document.querySelector('sp-progress-bar');
function updateProgress(pct) {
  bar.progress = pct;
  if (pct >= 100) bar.label = 'Complete';
}
```

## Accessibility

- Renders with `role="progressbar"` — screen readers announce progress automatically
- `label` is the accessible name — always provide it; labels should end with `…` to indicate an ongoing process (e.g., "Uploading…")
- For indeterminate bars, `aria-valuenow` is omitted — screen readers announce it as in-progress without a value
- Don't use `indeterminate` for a long time without updating — users need to know the operation is still running

## Gotchas

- `progress` is percentage-based (0–100) — convert other ranges before setting
- `label` is both accessible name **and** visible text — don't set it to a developer-facing string
- `static-color="white"` only affects the bar fill; you may also need to adjust the label color via CSS if the background is dark
