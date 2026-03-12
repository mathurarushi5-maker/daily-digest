# PPK Template Starter

Lit + Vite prototype template with Spectrum Web Components and Adobe services.

## Commands
- `pnpm dev` - Start dev server (HTTPS)
- `pnpm build` - Production build
- `pnpm lint` - TypeScript + ESLint

## Architecture
- **Client-only application** - No backend/server code; hosted on an internal deployment platform
- Entry: src/main.ts → src/components/App.ts
- Auth: IMS singleton via Lit Context from src/contexts/IMSContext.ts
- UI: Spectrum Web Components (`@spectrum-web-components/*`) with `spectrum-two` theme
- Framework: Lit 3 with TypeScript decorators
- SWC version: `@spectrum-web-components` **1.11.2**

## Services (IMPORTANT)

**Always explore `@adtech/protopack-services-all` first for service requests.**

Available services (inspect package for full listing):
- `firefly` - Firefly API (image generation, upscaling)
- `ps` - Photoshop API
- `lightroom` - Lightroom API
- `digitalImaging` - Digital imaging services
- `adobe3p` - Third-party Adobe services

If a service doesn't exist in @adtech packages, check the Services MCP server, then inform the user.

## Authentication
For all Adobe API calls, get credentials from IMS context:
```typescript
import { consume } from '@lit/context';
import { IMSContext } from '../contexts/IMSContext.js';
import type { Ims } from '../utils/IMS.js';

@consume({ context: IMSContext, subscribe: true })
@property({ attribute: false })
ims!: Ims;

// Access token
const token = this.ims?.tokenData?.token;        // Bearer token
const apiKey = this.ims?.adobeid?.client_id;      // x-api-key
```

Do NOT use separate API key environment variables.

## Key Rules
- Use sentence case for all text (not Title Case)
- Follow Spectrum Web Components patterns (see .agents/rules/)
- Always use `system="spectrum-two"` on `<sp-theme>`
- Use `@spectrum-web-components/bundle/elements.js` for SWC component imports (bundle-only policy)
- Keep icon imports tree-shaken via `@spectrum-web-components/icons-workflow/icons/*.js`
- Always use `.js` extension on SWC imports
- Use Lit decorators (@customElement, @property, @state, @query, @consume)
- Use property binding (`.value`) not attribute binding for form controls
- Dialogs require three layers: sp-overlay + sp-dialog-base + sp-dialog
- Vite only (no webpack/parcel)

## AI Agent Configuration
- `.agents/rules/` - Cursor/agent rules for SWC, Spectrum 2 design, styling, icons, etc.
- `.agents/skills/spectrum-web-components/` - SWC component and guide reference docs
- `.agents/skills/adtech-services/` - Adobe service integration docs
- `.agents/mcp.json` - MCP server configuration (Figma, Playwright, Adobe tools)
