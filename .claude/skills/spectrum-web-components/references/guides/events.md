# Events — SWC in Lit

## Reading values from SWC events

SWC events bubble from shadow DOM. `e.target` is the host element (`<sp-*>`), not the internal `<input>`. Read the value from the element's JS property:

```typescript
private _handleInput(e: Event): void {
  const field = e.target as Textfield;
  this._value = field.value; // JS property
}

private _handleChange(e: Event): void {
  const checkbox = e.target as Checkbox;
  this._checked = checkbox.checked; // JS property
}
```

Never do `(e.target as HTMLInputElement).value` on an SWC element.

## Key SWC event patterns

### `input` vs `change`

- `input` — fires on every keystroke / drag tick (live filtering, character counts)
- `change` — fires on commit: blur, Enter, or selection (validation, saving)

### Picker / menu selection

```typescript
private _handlePickerChange(e: Event): void {
  const picker = e.target as Picker;
  this._selected = picker.value;
}

render() {
  return html`
    <sp-picker label="Format" @change=${this._handlePickerChange}>
      <sp-menu-item value="png">PNG</sp-menu-item>
      <sp-menu-item value="jpg">JPEG</sp-menu-item>
    </sp-picker>
  `;
}
```

### Overlay open/close

```typescript
<sp-overlay
  @sp-opened=${() => { this._open = true; }}
  @sp-closed=${() => { this._open = false; }}
>
  <sp-popover>...</sp-popover>
</sp-overlay>
```

### Checkbox / switch

```typescript
private _handleCheck(e: Event): void {
  this._accepted = (e.target as Checkbox).checked;
}

private _handleToggle(e: Event): void {
  this._darkMode = (e.target as Switch).checked;
}
```

## Dispatching custom events

```typescript
// composed: true to cross shadow DOM boundaries
this.dispatchEvent(new CustomEvent('item-saved', {
  detail: { id: this._id },
  bubbles: true, composed: true,
}));
```

## Document-level listeners

```typescript
connectedCallback(): void {
  super.connectedCallback();
  document.addEventListener('keydown', this._handleKeydown);
}

disconnectedCallback(): void {
  document.removeEventListener('keydown', this._handleKeydown);
  super.disconnectedCallback();
}

private _handleKeydown = (e: KeyboardEvent): void => {
  if (e.key === 'Escape') this._closePanel();
};
```
