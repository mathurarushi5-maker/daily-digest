# Dialog vs Alert Dialog

> When should you use `sp-dialog` vs `sp-alert-dialog`?

Both are modal overlays but they serve different purposes and have different levels of structural flexibility.

## Decision guide

**Use `sp-alert-dialog` when:**
- You're interrupting the user to communicate something they **must acknowledge or decide**
- The content is a short message + 1–3 buttons (no forms or complex content)
- The situation maps to one of the five variants: confirmation, information, warning, error, destructive

**Use `sp-dialog` when:**
- The modal contains a **form, complex content, or rich UI**
- You need flexible layout (hero images, footers, custom content)
- The user doesn't necessarily need to acknowledge — they can dismiss via the × button
- None of the alert-dialog variants fit the use case

## Quick reference

| | `sp-dialog` | `sp-alert-dialog` |
|--|-------------|-------------------|
| ARIA role | `dialog` | `alertdialog` |
| Dismissable | Yes (`dismissable` attribute) | No — buttons only |
| Content | Flexible (slots: heading, body, footer, hero, button) | Opinionated (heading + body + buttons) |
| Layout | You control it | Fixed structure |
| Variants | None | confirmation, information, warning, error, destructive |
| Forms / rich content | ✅ Yes | ❌ No |
| Urgency | Lower | Higher (screen readers prioritize `alertdialog`) |

## Examples

### Use alert-dialog — "are you sure?"
```html
<!-- Destructive confirmation with fixed structure -->
<sp-alert-dialog variant="destructive">
  <h2 slot="heading">Delete file?</h2>
  This action cannot be undone.
  <sp-button slot="button" variant="secondary" treatment="outline">Cancel</sp-button>
  <sp-button slot="button" variant="negative">Delete</sp-button>
</sp-alert-dialog>
```

### Use dialog — form in a modal
```html
<!-- Complex content, dismissable, flexible layout -->
<sp-dialog dismissable size="m">
  <h2 slot="heading">Rename file</h2>
  <sp-textfield label="File name" value="document.pdf"></sp-textfield>
  <sp-button slot="button" variant="secondary" treatment="outline">Cancel</sp-button>
  <sp-button slot="button" variant="accent">Rename</sp-button>
</sp-dialog>
```

## Edge cases

- **"Your session is about to expire"** → `sp-alert-dialog` with `information` variant
- **"Upload a profile photo"** (drag-drop area) → `sp-dialog` (complex content)
- **"Confirm your email address"** (just a message + OK) → `sp-alert-dialog` with `information`
- **"Edit your billing details"** (form with multiple fields) → `sp-dialog`
- **Server error that blocks the user** → `sp-alert-dialog` with `error` variant
