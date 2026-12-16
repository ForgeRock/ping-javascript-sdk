# @forgerock/recognize

Facial recognition client for the Ping JavaScript SDK.

## Installation

```bash
npm install @forgerock/recognize
```

## Vite

Use `recognizeVite()` from `@forgerock/recognize/vite`:

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import { recognizeVite } from '@forgerock/recognize/vite';

export default defineConfig({
  plugins: [recognizeVite()],
});
```

For development, the plugin keeps Recognize out of dependency pre-bundling. In ES application and
library builds, it places one copy of each original `wasm.wasm` and `wasm.data` beside the generated
loader. Explicit runtime URL overrides always take precedence.

### React Router with SSR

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

### Initialize Recognize in an effect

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

## TanStack Start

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

The plugin marks Recognize's loader as a shared chunk, not another application entry point, so
TanStack Start's single-entry client manifest can consume it. No framework-specific workarounds
are needed. When using SSR, initialize Recognize after hydration with `useEffect`, as shown above.

## Next.js / Turbopack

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

The adapter applies the payload handling only to the client build. It emits one copy of the original
`wasm.wasm` and `wasm.data` into `.next/static/recognize` and supplies browser-valid default asset
URLs. No public asset copies or URL overrides are needed.

Initialize Recognize only in a Client Component after hydration:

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
