# sp-coachmark

**Package:** `@spectrum-web-components/coachmark`
**Element:** `<sp-coachmark>`
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/?path=/docs/coachmark--docs

## When to use

Guided onboarding tours that highlight UI features step-by-step. A coachmark is a popover-style callout with optional media, navigation buttons, and step count. Use sparingly — tours interrupt the user's workflow.

## Key attributes

| Attribute | Type | Default | Notes |
|-----------|------|---------|-------|
| `open` | boolean | `false` | Controls visibility |
| `placement` | `top` \| `right` \| `bottom` \| `left` + start/end variants | `right` | Popover position |
| `primary-cta` | string | — | Label for the primary/next button |
| `secondary-cta` | string | — | Label for the secondary/back button |
| `current-step` | number | — | Current step number |
| `total-steps` | number | — | Total steps in the tour |
| `modifier-keys` | string[] | `[]` | Keyboard shortcut modifiers to display |

## Slots

| Slot | Purpose |
|------|---------|
| `title` | Coachmark heading |
| `content` | Body text |
| `asset` | Media/image |
| `cover-photo` | Cover image (standard/quiet variant) |
| `step-count` | Custom pagination text |
| `actions` | `sp-action-menu` for contextual options (e.g., "Skip tour") |
| *(default)* | Additional popover content |

## Events

| Event | When |
|-------|------|
| `primary` | Primary CTA button clicked |
| `secondary` | Secondary CTA button clicked |

## Common patterns

### Single tip (no steps)
```html
<sp-coachmark open placement="bottom" primary-cta="Got it">
  <div slot="title">New feature: Batch export</div>
  <div slot="content">
    Select multiple files and export them all at once using the toolbar.
  </div>
</sp-coachmark>
```

### Multi-step tour
```html
<sp-coachmark
  open
  placement="right"
  current-step="2"
  total-steps="5"
  primary-cta="Next"
  secondary-cta="Back">
  <div slot="title">Step 2: Add collaborators</div>
  <div slot="content">
    Click the share button to invite team members to this project.
  </div>
  <sp-action-menu slot="actions" label="Tour options" quiet>
    <sp-menu-item value="skip">Skip tour</sp-menu-item>
  </sp-action-menu>
</sp-coachmark>
```
```js
const mark = document.querySelector('sp-coachmark');
mark.addEventListener('primary', () => goToStep(currentStep + 1));
mark.addEventListener('secondary', () => goToStep(currentStep - 1));
```

### With image
```html
<sp-coachmark open placement="bottom" primary-cta="Next" current-step="1" total-steps="3">
  <div slot="title">Welcome to the editor</div>
  <div slot="content">Use the toolbar on the left to add elements.</div>
  <img slot="asset" src="editor-tour.png" alt="Screenshot of editor toolbar" />
</sp-coachmark>
```

## Accessibility

- Always provide a `title` slot — it is the coachmark's accessible heading
- `content` should be concise and actionable
- Button labels (`primary-cta`, `secondary-cta`) must describe the action — "Next" and "Back" are acceptable in a tour context
- Provide a "Skip tour" option via the `actions` slot so users can dismiss the tour at any point
- Images in `asset` slot need descriptive `alt` text

## Gotchas

- `sp-coachmark` is not connected to an overlay system by default — you must position it yourself (typically via `sp-overlay` or absolute CSS near the target element)
- `primary` and `secondary` events fire on button click — tour step management (advancing, retreating, ending) is entirely your responsibility
- `current-step` and `total-steps` are display-only — they don't drive any internal state machine
