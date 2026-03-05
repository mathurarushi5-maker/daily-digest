# Icon System

**Package:** `@spectrum-web-components/icons-workflow`

## Import pattern

Import individual icon elements for tree-shaking:

```typescript
import '@spectrum-web-components/icons-workflow/icons/sp-icon-edit.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-delete.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-add.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-checkmark.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-close.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-more.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-settings.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-search.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-copy.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-info.js';
import '@spectrum-web-components/icons-workflow/icons/sp-icon-alert.js';
```

## Usage patterns

```html
<!-- In action-button slot -->
<sp-action-button label="Edit">
  <sp-icon-edit slot="icon"></sp-icon-edit>
</sp-action-button>

<!-- In button slot -->
<sp-button variant="accent">
  <sp-icon-add slot="icon"></sp-icon-add>
  Add item
</sp-button>

<!-- Standalone with accessible label -->
<sp-icon-checkmark label="Complete"></sp-icon-checkmark>

<!-- Standalone decorative (no label = aria-hidden) -->
<sp-icon-checkmark></sp-icon-checkmark>
```

## Accessibility

- Icon-only buttons MUST have a `label` attribute on the button
- Standalone meaningful icons should have a `label` attribute
- Decorative icons (no label) are automatically `aria-hidden`

## Naming convention

Icons follow kebab-case: `sp-icon-{name}`

Common icons: `sp-icon-edit`, `sp-icon-delete`, `sp-icon-add`, `sp-icon-close`, `sp-icon-checkmark`, `sp-icon-more`, `sp-icon-settings`, `sp-icon-search`, `sp-icon-copy`, `sp-icon-info`, `sp-icon-alert`, `sp-icon-folder`, `sp-icon-file-text`, `sp-icon-download`, `sp-icon-upload`, `sp-icon-share`, `sp-icon-filter`, `sp-icon-sort`, `sp-icon-refresh`, `sp-icon-undo`, `sp-icon-redo`
