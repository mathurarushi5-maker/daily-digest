---
name: spectrum-web-components
description: Build accessible UI with Spectrum Web Components (SWC) and Lit. Use when developers mention Spectrum Web Components, SWC, sp-button, sp-theme, @spectrum-web-components, Lit components, or Adobe design system web components. Provides documentation for buttons, forms, dialogs, tables, overlays, menus, and other accessible components using the spectrum-two theme.
license: Apache-2.0
compatibility: Requires a Lit 3 project with @spectrum-web-components packages installed.
metadata:
  author: Adobe
  website: https://opensource.adobe.com/spectrum-web-components/
---

# Spectrum Web Components (SWC)

Spectrum Web Components is Adobe's open-source implementation of the Spectrum design system built on LitElement. Components use shadow DOM, provide built-in accessibility, and work with the `spectrum-two` theme.

**SWC version:** `@spectrum-web-components` **1.11.2**
**Storybook:** https://opensource.adobe.com/spectrum-web-components/storybook/

## Documentation Structure

The `references/` directory contains detailed documentation organized as follows:

### Guides
- [Getting started](references/guides/getting-started.md): Vite + Lit 3 project setup, SWC installation, sp-theme structure, TypeScript configuration
- [Component patterns](references/guides/component-patterns.md): Overlay patterns, dynamic lists, toast managers, extending SWC, waiting for element readiness
- [Events](references/guides/events.md): SWC event handling in Lit — input vs change, picker selection, overlay open/close, dispatching custom events
- [Theming](references/guides/theming.md): Dynamic theme switching, sp-theme attributes, CSS token overrides, scoped themes
- [Forms](references/guides/forms.md): Form state management, validation, form collection patterns

### Components — Buttons & Actions
- [button](references/components/button.md): sp-button — variants, sizes, pending, icon-only, href
- [action-button](references/components/action-button.md): sp-action-button — toggle, quiet, icon-only, hold affordance
- [button-group](references/components/button-group.md): sp-button-group — spacing and wrapping for buttons
- [action-group](references/components/action-group.md): sp-action-group — grouping action buttons with selection
- [action-bar](references/components/action-bar.md): sp-action-bar — bulk selection action toolbar
- [clear-button](references/components/clear-button.md): sp-clear-button — clear/reset sub-component
- [close-button](references/components/close-button.md): sp-close-button — dismiss sub-component

### Components — Forms
- [textfield](references/components/textfield.md): sp-textfield — validation, multiline, quiet, help text
- [number-field](references/components/number-field.md): sp-number-field — numeric input with steppers, formatting
- [search](references/components/search.md): sp-search — search input with clear button
- [checkbox](references/components/checkbox.md): sp-checkbox — checked, indeterminate, invalid
- [radio](references/components/radio.md): sp-radio — single option in exclusive group
- [radio-group](references/components/radio-group.md): sp-radio-group — container for radio options
- [switch](references/components/switch.md): sp-switch — on/off toggle
- [slider](references/components/slider.md): sp-slider — range selection with handles
- [picker](references/components/picker.md): sp-picker — dropdown selection
- [combobox](references/components/combobox.md): sp-combobox — searchable dropdown selection
- [field-label](references/components/field-label.md): sp-field-label — accessible form labels
- [field-group](references/components/field-group.md): sp-field-group — grouping form fields
- [help-text](references/components/help-text.md): sp-help-text — informational/error text for fields
- [picker-button](references/components/picker-button.md): sp-picker-button — trigger sub-component
- [infield-button](references/components/infield-button.md): sp-infield-button — button inside form fields

### Components — Menus
- [menu](references/components/menu.md): sp-menu — list of actions/options
- [menu-item](references/components/menu-item.md): sp-menu-item — single option/action
- [menu-group](references/components/menu-group.md): sp-menu-group — grouped menu items with heading
- [menu-divider](references/components/menu-divider.md): sp-menu-divider — separator between sections
- [action-menu](references/components/action-menu.md): sp-action-menu — dropdown actions

### Components — Navigation
- [tabs](references/components/tabs.md): sp-tabs / sp-tab / sp-tab-panel — tabbed navigation
- [sidenav](references/components/sidenav.md): sp-sidenav — vertical sidebar navigation
- [top-nav](references/components/top-nav.md): sp-top-nav — horizontal top navigation
- [breadcrumbs](references/components/breadcrumbs.md): sp-breadcrumbs — hierarchical location
- [link](references/components/link.md): sp-link — inline navigation

### Components — Overlays & Dialogs
- [overlay](references/components/overlay.md): sp-overlay — overlay management
- [dialog](references/components/dialog.md): sp-dialog — modal shell, slots, three-layer pattern
- [dialog-in-overlay](references/components/dialog-in-overlay.md): Three-layer pattern, shadow DOM constraints
- [alert-dialog](references/components/alert-dialog.md): sp-alert-dialog — confirmation, destructive
- [popover](references/components/popover.md): sp-popover — overlay content container
- [tooltip](references/components/tooltip.md): sp-tooltip — placement, trigger
- [tray](references/components/tray.md): sp-tray — mobile-friendly bottom overlay

### Components — Data Display
- [table](references/components/table.md): sp-table — tabular data with sorting/selection
- [badge](references/components/badge.md): sp-badge — color-categorized metadata
- [status-light](references/components/status-light.md): sp-status-light — status indicators
- [meter](references/components/meter.md): sp-meter — measured values (storage, strength)
- [progress-bar](references/components/progress-bar.md): sp-progress-bar — operation progress
- [progress-circle](references/components/progress-circle.md): sp-progress-circle — compact spinner
- [tags](references/components/tags.md): sp-tags — keyword/category labels

### Components — Content & Layout
- [card](references/components/card.md): sp-card — content summary with image
- [accordion](references/components/accordion.md): sp-accordion — collapsible sections
- [divider](references/components/divider.md): sp-divider — visual separator
- [split-view](references/components/split-view.md): sp-split-view — resizable two-pane layout
- [avatar](references/components/avatar.md): sp-avatar — user/entity thumbnail
- [thumbnail](references/components/thumbnail.md): sp-thumbnail — small preview image
- [asset](references/components/asset.md): sp-asset — file/document preview
- [illustrated-message](references/components/illustrated-message.md): sp-illustrated-message — empty states, errors
- [dropzone](references/components/dropzone.md): sp-dropzone — drag-and-drop area

### Components — Notifications
- [toast](references/components/toast.md): sp-toast — transient notifications
- [alert-banner](references/components/alert-banner.md): sp-alert-banner — persistent page-level alerts
- [contextual-help](references/components/contextual-help.md): sp-contextual-help — inline help popover
- [coachmark](references/components/coachmark.md): sp-coachmark — guided onboarding

### Components — Color
- [color-area](references/components/color-area.md): sp-color-area — 2D color picker
- [color-slider](references/components/color-slider.md): sp-color-slider — single channel slider
- [color-wheel](references/components/color-wheel.md): sp-color-wheel — hue selection
- [color-field](references/components/color-field.md): sp-color-field — hex/channel text input
- [color-handle](references/components/color-handle.md): sp-color-handle — draggable color marker
- [color-loupe](references/components/color-loupe.md): sp-color-loupe — magnified color preview
- [swatch](references/components/swatch.md): sp-swatch — color preview
- [swatch-group](references/components/swatch-group.md): sp-swatch-group — color palette

### Components — Icons
- [icon](references/components/icon.md): Icon system — imports, usage, accessibility

### Component Comparison Guides
- [checkbox-vs-switch](references/components/checkbox-vs-switch.md): When to use checkbox vs switch
- [checkbox-vs-radio](references/components/checkbox-vs-radio.md): When to use checkbox vs radio
- [radio-vs-picker](references/components/radio-vs-picker.md): When to use radio vs picker
- [picker-vs-combobox](references/components/picker-vs-combobox.md): When to use picker vs combobox
- [dialog-vs-alert-dialog](references/components/dialog-vs-alert-dialog.md): When to use dialog vs alert-dialog
