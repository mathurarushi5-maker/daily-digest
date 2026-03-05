# sp-tags / sp-tag

**Package:** `@spectrum-web-components/tags`
**Elements:** `<sp-tags>`, `<sp-tag>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/tags--docs

## When to use

Display a collection of labels, keywords, or filters — especially where tags can be individually removed. Common for multi-value inputs (selected filters, applied labels, keywords on a document).

For static read-only category labels, consider `sp-badge` instead.

## Key attributes — sp-tag

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `value` | string | — | Identifies the tag |
| `disabled` | boolean | `false` | |
| `invalid` | boolean | `false` | Error state |
| `deletable` | boolean | `false` | Shows delete (×) button; tag becomes focusable |
| `size` | `s` \| `m` \| `l` | `m` | |

## Slots — sp-tag

| Slot | Purpose |
|------|---------|
| *(default)* | Tag label text |
| `avatar` | `sp-avatar` element |
| `icon` | Leading icon |

## Events

| Event | Fires on | When |
|-------|----------|------|
| `delete` | `sp-tag` | Delete button clicked or Delete/Backspace pressed (cancelable) |

## Common patterns

### Read-only tags
```html
<sp-tags>
  <sp-tag>JavaScript</sp-tag>
  <sp-tag>TypeScript</sp-tag>
  <sp-tag>Lit</sp-tag>
</sp-tags>
```

### Deletable tags (e.g., applied filters)
```html
<sp-tags>
  <sp-tag deletable value="js">JavaScript</sp-tag>
  <sp-tag deletable value="ts">TypeScript</sp-tag>
  <sp-tag deletable value="lit">Lit</sp-tag>
</sp-tags>
```
```js
tags.addEventListener('delete', (e) => {
  const value = e.target.value;
  // Remove the tag from your data and re-render
  e.target.remove();
});
```

### With avatar
```html
<sp-tags>
  <sp-tag deletable>
    <sp-avatar slot="avatar" src="alice.jpg" label="Alice"></sp-avatar>
    Alice
  </sp-tag>
  <sp-tag deletable>
    <sp-avatar slot="avatar" src="bob.jpg" label="Bob"></sp-avatar>
    Bob
  </sp-tag>
</sp-tags>
```

### With icon
```html
<sp-tags>
  <sp-tag>
    <sp-icon-label slot="icon"></sp-icon-label>
    Important
  </sp-tag>
</sp-tags>
```

### Invalid state
```html
<sp-tags>
  <sp-tag invalid>Invalid tag</sp-tag>
</sp-tags>
```

## Keyboard navigation

- **Tab** — Enters the tag group; only `deletable` tags receive focus (read-only tags are not focusable)
- **Arrow keys** — Navigate between focusable (deletable) tags
- **Delete / Backspace** — Fires `delete` event on focused tag
- **Tab / Shift+Tab** — Navigate out of the group

## Accessibility

- `sp-tags` renders with `role="list"`; `sp-tag` renders with `role="listitem"`
- Only `deletable` tags participate in keyboard navigation (roving tabindex)
- Read-only tags have no keyboard or mouse interaction
- The `delete` event is cancelable — call `event.preventDefault()` to block deletion

## Gotchas

- `deletable` must be set for the delete button to appear and for the tag to be keyboard-focusable
- The `delete` event fires on the tag, not on the container — use event delegation on `sp-tags` or attach listeners per tag
- `sp-tags` does not manage the underlying data — removing the DOM element is your responsibility in the `delete` handler
