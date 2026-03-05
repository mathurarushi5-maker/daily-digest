---
name: adtech-services
description: Discover and integrate @adtech service packages in Protopack projects. Use when users ask to list available services, use Adobe APIs (Firefly, Photoshop, Lightroom, etc.), or configure authentication.
---

# AdTech Services

Use this skill when a user asks about available Adobe services or needs help integrating @adtech packages.

**Note**: These are internal Adobe packages without public documentation. Discover available methods by inspecting the package source and TypeScript types directly.

## Package overview

The primary package is `@adtech/protopack-services-all`, which provides a unified `apis` object for accessing Adobe services.

```typescript
import { apis } from '@adtech/protopack-services-all';
```

## Available services

| Service | Description |
|---------|-------------|
| `apis.firefly` | Firefly API (image generation, upscaling, expand, fill) |
| `apis.ps` | Photoshop API (actions, smart objects, layer operations) |
| `apis.lightroom` | Lightroom API (presets, auto-tone, masking) |
| `apis.digitalImaging` | Digital imaging services |
| `apis.adobe3p` | Third-party Adobe services |

## Authentication (Lit Context pattern)

For all Adobe API calls, credentials come from IMS via Lit Context:

```typescript
import { consume } from '@lit/context';
import { IMSContext } from '../contexts/IMSContext.js';
import type { Ims } from '../utils/IMS.js';

@consume({ context: IMSContext, subscribe: true })
@property({ attribute: false })
ims!: Ims;

const token = this.ims?.tokenData?.token;      // Bearer token
const apiKey = this.ims?.adobeid?.client_id;    // x-api-key
```

**Important**: Do not use service-specific API key environment variables when IMS is available.
