# Checkbox vs Switch

> When should you use `sp-checkbox` vs `sp-switch`?

Both are binary on/off controls, but they differ in **when the change takes effect** and **what the user expects to happen**.

## Decision guide

**Use `sp-switch` when:**
- The change takes effect **immediately** without a Save/Apply button
- The user is toggling a live setting (dark mode, notifications, auto-save)
- It's a standalone preference, not part of a larger form

**Use `sp-checkbox` when:**
- The change is part of a **form that requires submission**
- You need an **indeterminate** (tri-state) option, e.g. a "select all" parent
- You're presenting **multiple independent options** in a group
- The selection affects the form's submit payload

## Quick reference

| | `sp-checkbox` | `sp-switch` |
|--|--------------|-------------|
| Takes effect | On form submit | Immediately |
| Indeterminate state | ✅ Yes | ❌ No |
| Multiple in a group | ✅ `sp-field-group` | ❌ Standalone only |
| Typical context | Forms | Settings panels, live toggles |
| Label convention | "I agree to the terms" | "Dark mode", "Auto-save" |

## Examples

### Checkbox — part of a form
```html
<!-- User submits the form to apply these choices -->
<form>
  <sp-field-group>
    <sp-field-label>Notify me about</sp-field-label>
    <sp-checkbox name="notify" value="comments">New comments</sp-checkbox>
    <sp-checkbox name="notify" value="mentions">Mentions</sp-checkbox>
    <sp-checkbox name="notify" value="updates">Product updates</sp-checkbox>
  </sp-field-group>
  <sp-button type="submit" variant="accent">Save preferences</sp-button>
</form>
```

### Switch — immediate live effect
```html
<!-- Change takes effect the moment the user toggles -->
<sp-switch checked onchange="toggleDarkMode(event.target.checked)">
  Dark mode
</sp-switch>
```

## Edge cases

- **"Remember me" on a login form** → checkbox (submitted with the form)
- **"Show advanced options" that reveals/hides UI immediately** → switch
- **"Agree to terms of service"** → checkbox (part of a form, requires submission)
- **"Email notifications"** in a settings panel that auto-saves → switch
- **"Email notifications"** in a modal with a Save button → checkbox
