# sp-accordion

**Package:** `@spectrum-web-components/accordion`
**Import:** `import '@spectrum-web-components/accordion/sp-accordion.js';` and `import '@spectrum-web-components/accordion/sp-accordion-item.js';`

## Patterns

```html
<sp-accordion>
  <sp-accordion-item label="General">
    <p>General settings content.</p>
  </sp-accordion-item>
  <sp-accordion-item label="Advanced">
    <p>Advanced settings content.</p>
  </sp-accordion-item>
  <sp-accordion-item label="About" disabled>
    <p>Disabled section.</p>
  </sp-accordion-item>
</sp-accordion>

<!-- Allow multiple open -->
<sp-accordion allow-multiple>
  <sp-accordion-item label="Section 1" open>Content 1</sp-accordion-item>
  <sp-accordion-item label="Section 2">Content 2</sp-accordion-item>
</sp-accordion>
```

## Key attributes

| Attribute | Type | Notes |
|-----------|------|-------|
| `allow-multiple` | boolean | Multiple items can be open |
| `size` | `s` \| `m` \| `l` \| `xl` | |

### Accordion item

| Attribute | Type | Notes |
|-----------|------|-------|
| `label` | string | Header text |
| `open` | boolean | Expanded state |
| `disabled` | boolean | |
