---
'@forgerock/recognize': minor
---

Add browser asset integrations for Recognize's WebAssembly runtime:

- `@forgerock/recognize/vite` adds `recognizeVite()` for Vite development and ES builds, including client-environment handling for React Router SSR.
- `@forgerock/recognize/next` adds `withRecognize()` for Next.js/Turbopack client builds.

Both automatically provide the original WebAssembly and data payloads with browser-valid default URLs.
