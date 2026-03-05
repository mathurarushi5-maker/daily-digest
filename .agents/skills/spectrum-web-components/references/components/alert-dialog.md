# sp-alert-dialog

**Package:** `@spectrum-web-components/alert-dialog`
**Import:** `import '@spectrum-web-components/alert-dialog/sp-alert-dialog.js';`

## When to use

Simple confirmation/alert flows. For complex content use `sp-dialog`.

## Patterns

```html
<!-- Confirmation -->
<overlay-trigger type="modal">
  <sp-button slot="trigger" variant="negative">Delete</sp-button>
  <sp-alert-dialog slot="click-content" variant="destructive">
    <h2 slot="heading">Delete item</h2>
    <p>This action can't be undone.</p>
    <sp-button slot="button" variant="secondary" treatment="outline">Cancel</sp-button>
    <sp-button slot="button" variant="negative">Delete</sp-button>
  </sp-alert-dialog>
</overlay-trigger>

<!-- Information -->
<sp-alert-dialog variant="information">
  <h2 slot="heading">Update available</h2>
  <p>A new version is ready to install.</p>
  <sp-button slot="button" variant="accent">Update now</sp-button>
</sp-alert-dialog>
```

## Key attributes

| Attribute | Type | Notes |
|-----------|------|-------|
| `variant` | `confirmation` \| `information` \| `warning` \| `error` \| `destructive` | |

## Slots

| Slot | Purpose |
|------|---------|
| `heading` | Title |
| *(default)* | Message body |
| `button` | Action buttons |
