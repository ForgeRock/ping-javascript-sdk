# @forgerock/recognize

Facial recognition client for the Ping JavaScript SDK.

## Installation

```bash
npm install @forgerock/recognize
```

## Usage

```ts
import { recognize } from '@forgerock/recognize';

const client = recognize({
  authorizationToken: 'USER_AUTHORIZATION_FROM_CUSTOMER',
  customer: 'CUSTOMER_NAME',
  serviceURL: 'KEYLESS_SERVICE_URL',
  transactionData: 'DATA_FROM_CUSTOMER_SERVER_TO_BE_SIGNED',
});

client.subscribe({
  next: (event) => console.log('[recognize]', event.type, event.detail),
  error: (err) => console.error('[recognize] error', err),
  complete: (detail) => console.log('[recognize] complete', detail),
});

await client.init({
  mode: 'mount',
  container: document.getElementById('app'),
  type: 'auth',
  username: 'USERNAME',
});

// When done
client.dispose();
```

## Configuration

| Option                     | Type       | Required | Description                    |
| -------------------------- | ---------- | -------- | ------------------------------ |
| `customer`                 | `string`   | Yes      | Customer identifier            |
| `serviceURL`               | `string`   | Yes      | URL of the recognition service |
| `authorizationToken`       | `string`   | No       | Authorization token            |
| `lang`                     | `string`   | No       | Language code for the UI       |
| `theme`                    | `unknown`  | No       | Theme object                   |
| `disableSteps`             | `string[]` | No       | Steps to skip in the flow      |
| `enableCameraFlash`        | `boolean`  | No       | Enable camera flash            |
| `enableCameraInstructions` | `boolean`  | No       | Show camera instructions       |
| `disableLogger`            | `boolean`  | No       | Disable internal logging       |
| `disablePoweredBy`         | `boolean`  | No       | Hide the "Powered by" badge    |
| `enableWasmPthreads`       | `boolean`  | No       | Enable WASM pthreads           |
| `operationID`              | `string`   | No       | Custom operation ID            |
| `transactionData`          | `string`   | No       | Transaction data string        |

## Bundler and framework integrations

These integrations are optional. They are only needed when bundling Recognize with the corresponding
tool; they are not required to use `recognize()` directly.

### Vite

Use `recognizeVite()` from `@forgerock/recognize/vite`:

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import { recognizeVite } from '@forgerock/recognize/vite';

export default defineConfig({
  plugins: [recognizeVite()],
});
```

In development, the plugin keeps Recognize out of dependency pre-bundling. In ES application and
library builds, it places one copy of each original `wasm.wasm` and `wasm.data` beside the generated
loader. Explicit runtime URL overrides always take precedence.

#### React Router with SSR

If you are running React Router with SSR enabled, limit the plugin to Vite's client environment:

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import { reactRouter } from '@react-router/dev/vite';
import { recognizeVite } from '@forgerock/recognize/vite';

const recognize = recognizeVite();

export default defineConfig({
  plugins: [
    { ...recognize, applyToEnvironment: (environment) => environment.name === 'client' },
    reactRouter(),
  ],
});
```

Initialize Recognize after hydration with `useEffect`:

```tsx
useEffect(() => {
  const client = recognize(config);

  void client.init({
    container: container.current,
    mode: 'mount',
    type: 'auth',
    username: 'USERNAME',
  });

  return () => client.dispose();
}, []);
```

### TanStack Start

Use `recognizeVite()` in your Vite configuration:

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import viteReact from '@vitejs/plugin-react';
import { recognizeVite } from '@forgerock/recognize/vite';

export default defineConfig({
  plugins: [recognizeVite(), tanstackStart(), viteReact()],
});
```

The plugin identifies Recognize's loader as a shared chunk, rather than another application entry
point, so TanStack Start's single-entry client manifest can consume it. No framework-specific
workarounds are needed. With SSR, initialize Recognize after hydration as shown in the React Router
example above.

### Next.js / Turbopack

Use `withRecognize()` from `@forgerock/recognize/next`:

```ts
// next.config.ts
import type { NextConfig } from 'next';
import { withRecognize } from '@forgerock/recognize/next';

const nextConfig: NextConfig = {
  // Your existing Next.js configuration.
};

export default withRecognize(nextConfig);
```

Without existing Next.js options, use `export default withRecognize();`.

The adapter applies payload handling only to the client build. It emits one copy of the original
`wasm.wasm` and `wasm.data` in `.next/static/recognize` and supplies browser-valid default URLs. No
public asset copies or URL overrides are needed.

Recognize must be initialized in a Client Component after hydration:

```tsx
// components/recognize-client.tsx
'use client';

import { useEffect } from 'react';
import { recognize } from '@forgerock/recognize';

// Inside your component:
useEffect(() => {
  const client = recognize(config);

  void client.init({
    container: container.current,
    mode: 'mount',
    type: 'auth',
    username: 'USERNAME',
  });

  return () => client.dispose();
}, []);
```
