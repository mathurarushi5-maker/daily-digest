# sp-dropzone

**Package:** `@spectrum-web-components/dropzone`
**Element:** `<sp-dropzone>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/dropzone--docs

## When to use

A designated drop target where users drag-and-drop files or objects to initiate an upload. More discoverable than a plain `<input type="file">` for desktop workflows. Always pair with a visible `<input type="file">` fallback for keyboard and mobile users.

See also: [illustrated-message.md](./illustrated-message.md)

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `dragged` | boolean | `false` | Set while files are dragged over; set automatically by the component |
| `filled` | boolean | `false` | Indicates a file has already been dropped |
| `drop-effect` | `'copy'` \| `'move'` \| `'link'` \| `'none'` | `'copy'` | Controls the browser drag cursor and `dataTransfer.dropEffect` |

## Events

| Event | Cancelable | Detail | Description |
|-------|-----------|--------|-------------|
| `sp-dropzone-should-accept` | **Yes** | `DragEvent` | Fired on `dragover` — cancel to reject the drag |
| `sp-dropzone-dragover` | No | `DragEvent` | Fired while an accepted drag is hovering |
| `sp-dropzone-dragleave` | No | `DragEvent` | Fired when drag leaves (100ms debounced) |
| `sp-dropzone-drop` | No | `DragEvent` | Fired on drop — access files via `event.detail.dataTransfer.files` |

## Common patterns

### Basic dropzone

```html
<sp-dropzone tabindex="0">
  <sp-illustrated-message heading="Drag and Drop Your File">
    <svg aria-hidden="true"><!-- illustration --></svg>
    <p slot="description">
      <sp-link href="javascript:;" id="browse-link">Browse</sp-link> to select a file
    </p>
  </sp-illustrated-message>
</sp-dropzone>
<input type="file" id="file-input" style="display:none" />
<script>
  document.getElementById('browse-link').addEventListener('click', () => {
    document.getElementById('file-input').click();
  });
</script>
```

### Validating file type before accepting

```js
dropzone.addEventListener('sp-dropzone-should-accept', (e) => {
  const items = e.detail.dataTransfer.items;
  for (const item of items) {
    if (!['image/png', 'image/jpeg'].includes(item.type)) {
      e.preventDefault(); // reject — no drop allowed
      return;
    }
  }
});
```

### Handling the drop

```js
dropzone.addEventListener('sp-dropzone-drop', (e) => {
  const files = e.detail.dataTransfer.files;
  for (const file of files) {
    uploadFile(file);
  }
});
```

## Accessibility

- Add `tabindex="0"` so the dropzone is keyboard-focusable
- Always provide a visible `<input type="file">` triggered by a button or link — keyboard and mobile users can't drag-and-drop
- Label the dropzone's purpose clearly in the `sp-illustrated-message` heading

## Gotchas

- `sp-dropzone-dragleave` is debounced by 100ms to avoid spurious fires as the cursor crosses child elements
- Cancelling `sp-dropzone-should-accept` prevents `sp-dropzone-dragover` from firing and blocks the drop entirely
- `drop-effect` sets the cursor affordance only — it does not restrict what data is transferred; validate in `sp-dropzone-should-accept` or `sp-dropzone-drop`
- The component attaches its own `dragover`, `dragleave`, and `drop` listeners internally; avoid double-handling these native events
