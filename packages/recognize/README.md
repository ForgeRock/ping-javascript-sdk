# @forgerock/recognize/vite

Vite integration for `@forgerock/recognize`.

## Installation

```bash
npm install @forgerock/recognize
```

## Vite configuration

Add `recognizeVite()` to your Vite configuration:

```ts
// vite.config.ts
import { defineConfig } from 'vite';
import { recognizeVite } from '@forgerock/recognize/vite';

export default defineConfig({
  plugins: [recognizeVite()],
});
```

During an ES build, Vite emits the loader and the plugin places one copy of each original
`wasm.wasm` and `wasm.data` beside it. No manual asset copies or URL overrides are needed.
Explicit runtime URL overrides always take precedence.

## React Router framework mode with SSR

If you are running React Router with SSR enabled, limit the plugin to Vite's client environment,
since Recognize runs in the browser:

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

Initialize Recognize in an effect, after hydration:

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
