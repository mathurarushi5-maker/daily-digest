# sp-table

**Package:** `@spectrum-web-components/table`
**Import:** `import '@spectrum-web-components/table/elements.js';`

## Patterns

```html
<sp-table size="m">
  <sp-table-head>
    <sp-table-head-cell>Name</sp-table-head-cell>
    <sp-table-head-cell>Type</sp-table-head-cell>
    <sp-table-head-cell>Size</sp-table-head-cell>
  </sp-table-head>
  <sp-table-body>
    <sp-table-row>
      <sp-table-cell>Document.pdf</sp-table-cell>
      <sp-table-cell>PDF</sp-table-cell>
      <sp-table-cell>2.4 MB</sp-table-cell>
    </sp-table-row>
    <sp-table-row>
      <sp-table-cell>Image.png</sp-table-cell>
      <sp-table-cell>PNG</sp-table-cell>
      <sp-table-cell>1.1 MB</sp-table-cell>
    </sp-table-row>
  </sp-table-body>
</sp-table>
```

## Key attributes

| Attribute | Type | Notes |
|-----------|------|-------|
| `size` | `s` \| `m` \| `l` | |
| `selects` | `single` \| `multiple` | Row selection mode |
| `selected` | string[] | Selected row values |
| `emphasized` | boolean | |
| `quiet` | boolean | |

## Selection

```html
<sp-table selects="multiple" @change=${this._handleSelection}>
  <sp-table-body>
    <sp-table-row value="1"><sp-table-cell>Item 1</sp-table-cell></sp-table-row>
    <sp-table-row value="2"><sp-table-cell>Item 2</sp-table-cell></sp-table-row>
  </sp-table-body>
</sp-table>
```
