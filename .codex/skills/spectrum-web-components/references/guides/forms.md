# Forms — SWC in Lit

## Core pattern

State in `@state`, update on events, pass back via property binding:

```typescript
@state() private _email = '';

private _handleInput(e: Event): void {
  this._email = (e.target as Textfield).value;
}

render() {
  return html`
    <sp-textfield label="Email" type="email"
      .value=${this._email}
      @input=${this._handleInput}>
    </sp-textfield>
  `;
}
```

**Use `.value` property binding**, not `value=` attribute binding.

## Validation

Use `?invalid` boolean attribute:

```typescript
render() {
  return html`
    <sp-textfield label="Email" type="email"
      .value=${this._email}
      ?invalid=${this._emailError}
      @change=${this._validate}>
      <sp-help-text slot="help-text">Enter a valid email.</sp-help-text>
      <sp-help-text slot="negative-help-text">${this._emailError}</sp-help-text>
    </sp-textfield>
  `;
}
```

## Form collection: read values at submit

```typescript
@query('sp-textfield[label="Name"]') private _nameField!: Textfield;
@query('sp-textfield[label="Email"]') private _emailField!: Textfield;

private _handleSubmit(): void {
  const data = {
    name: this._nameField.value,
    email: this._emailField.value,
  };
  // submit data
}
```

## Gotchas

- Use `live()` directive if external code might reset values: `.value=${live(this._name)}`
- `sp-number-field` `.value` returns a string — parse with `Number()` or `parseFloat()`
- SWC form controls don't participate in native `<form>` submission by default
