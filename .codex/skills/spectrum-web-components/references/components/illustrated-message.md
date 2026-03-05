# sp-illustrated-message

**Package:** `@spectrum-web-components/illustrated-message`
**Element:** `<sp-illustrated-message>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/illustrated-message--docs

## When to use

Display an outline illustration combined with a heading and description in empty states, error pages, or as instructions inside a dropzone. Always provides a heading and, where appropriate, an actionable next step.

See also: [dropzone.md](./dropzone.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `heading` | string | `''` | Headline text; fallback if `heading` slot is empty |
| `description` | string | `''` | Body text; fallback if `description` slot is empty; plain text only |

## Slots

| Slot | Purpose |
|------|---------|
| *(default)* | SVG illustration displayed above the heading |
| `heading` | Rich heading content — overrides the `heading` attribute |
| `description` | Rich description — use this slot to include links or buttons |

## Common patterns

### Attribute-driven (simple)

```html
<sp-illustrated-message
  heading="No results found"
  description="Try adjusting your search or filters."
>
  <svg aria-hidden="true"><!-- illustration --></svg>
</sp-illustrated-message>
```

### With interactive description (dropzone instructions)

```html
<sp-illustrated-message heading="Drag and Drop Your File">
  <svg aria-hidden="true"><!-- illustration --></svg>
  <p slot="description">
    <sp-link href="javascript:;" onclick="document.getElementById('file-input').click()">
      Select a file
    </sp-link>
    from your computer
  </p>
</sp-illustrated-message>
<input type="file" id="file-input" style="display: none" />
```

### Error state

```html
<sp-illustrated-message heading="Error 404: Page Not Found">
  <svg aria-hidden="true"><!-- illustration --></svg>
  <div slot="description">
    <p>The page you requested does not exist.</p>
    <sp-button variant="primary" href="/">Go Home</sp-button>
  </div>
</sp-illustrated-message>
```

## Accessibility

- The heading renders as `<h2>` — always provide one; it is the primary label for the state
- SVG illustrations that are purely decorative should include `aria-hidden="true"`
- When showing error codes, lead with them: "Error 404: Page Not Found"
- Include actionable options (links, buttons) wherever possible

## Gotchas

- The heading always renders as `<h2>` regardless of page hierarchy — use the `heading` slot with your own heading element if you need a different level
- The `description` attribute is plain text only — use the `description` slot for links or rich markup
- `--mod-illustrated-message-display` controls internal layout (default `block`; use `flex` for flex alignment)
