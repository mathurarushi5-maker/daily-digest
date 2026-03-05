# sp-split-view

**Package:** `@spectrum-web-components/split-view`
**Element:** `<sp-split-view>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/split-view--docs

## When to use

A resizable two-pane layout — e.g., a file tree alongside a content editor, or a list alongside a detail panel. The user drags a handle to resize panes.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `resizable` | boolean | `false` | Enables drag-to-resize |
| `collapsible` | boolean | `false` | Allows primary pane to collapse fully |
| `vertical` | boolean | `false` | Stacks panes vertically instead of side-by-side |
| `primary-size` | number \| string | — | Initial size of primary pane (px or %) |
| `primary-min` | number | `0` | Minimum size of primary pane (px) |
| `primary-max` | number | — | Maximum size of primary pane (px) |
| `secondary-min` | number | `0` | Minimum size of secondary pane (px) |
| `secondary-max` | number | — | Maximum size of secondary pane (px) |
| `splitter-pos` | number | — | Current splitter position (read/write) |
| `label` | string | — | Accessible label for the splitter handle |

## Slots

| Slot | Purpose |
|------|---------|
| *(first child)* | Primary pane content |
| *(second child)* | Secondary pane content |

## Events

| Event | When |
|-------|------|
| `change` | Splitter position changes |

## Common patterns

### Basic resizable split
```html
<sp-split-view resizable label="Resize panels" style="height: 400px;">
  <div>
    <h3>File tree</h3>
    <!-- sidebar content -->
  </div>
  <div>
    <h3>Editor</h3>
    <!-- main content -->
  </div>
</sp-split-view>
```

### With initial size and min/max constraints
```html
<sp-split-view
  resizable
  primary-size="30%"
  primary-min="150"
  primary-max="500"
  label="Resize sidebar"
  style="height: 100vh;">
  <nav>Sidebar</nav>
  <main>Content</main>
</sp-split-view>
```

### Vertical split
```html
<sp-split-view resizable vertical label="Resize panels" style="height: 600px;">
  <header>Top panel</header>
  <main>Bottom panel</main>
</sp-split-view>
```

### Collapsible primary pane
```html
<sp-split-view resizable collapsible label="Toggle sidebar" primary-size="250">
  <nav>Collapsible sidebar</nav>
  <main>Content</main>
</sp-split-view>
```

### Reading splitter position
```js
const splitView = document.querySelector('sp-split-view');
splitView.addEventListener('change', (e) => {
  console.log('splitter at:', e.target.splitterPos);
});
```

## Keyboard navigation

When `resizable` is set, the splitter handle receives focus and can be moved with keyboard:

| Key | Action |
|-----|--------|
| **← / →** | Move splitter (horizontal) |
| **↑ / ↓** | Move splitter (vertical) |
| **Home** | Collapse primary pane (if `collapsible`) |
| **End** | Expand primary pane to maximum |

## Accessibility

- The splitter handle has `role="separator"` with `aria-orientation`, `aria-valuenow`, `aria-valuemin`, `aria-valuemax`
- Use `label` to give the splitter a meaningful accessible name (e.g., "Resize sidebar")
- Both panes should have their own landmark roles or headings so users can orient themselves

## Gotchas

- The `sp-split-view` itself needs an explicit height (or `height: 100%` with a sized parent) — it won't expand to fill content by default
- `primary-size` accepts both `px` values (number) and percentage strings (`"30%"`)
- `collapsible` only collapses the **primary** (first) pane, not the secondary
