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
  assets: {
    wasmBinary: { url: 'https://cdn.example.com/recognize/wasm.wasm', integrity: 'sha384-...' },
    wasmData: { url: 'https://cdn.example.com/recognize/wasm.data', integrity: 'sha384-...' },
    wasmScript: { url: 'https://cdn.example.com/recognize/wasm.js', integrity: 'sha384-...' },
  },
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

## Loading the SDK files

The Recognize SDK needs three files at runtime: `wasm.wasm`, `wasm.data` and `wasm.js`. The required `assets` option controls where they come from.

**CDN (primary).** Pass a map of URLs and Subresource Integrity hashes. Each file is fetched, checked against its hash, and only then handed to the SDK. If a hash does not match, or a file cannot be fetched, `init()` returns a `SDK_WEB_ASSEMBLY_IMPORT_FAILED` error and nothing is loaded. This lets the SDK be updated by changing the CDN files and hashes, without upgrading this package.

**Bundled (secondary).** Pass `assets: 'bundled'` to use the files shipped inside this package. There is no integrity check, and updating the files requires upgrading the package.

```ts
const client = recognize({ assets: 'bundled', customer, serviceURL });
```

## Configuration

| Option                     | Type       | Required | Description                               |
| -------------------------- | ---------- | -------- | ----------------------------------------- |
| `assets`                   | `object`   | Yes      | CDN URL and integrity map, or `'bundled'` |
| `customer`                 | `string`   | Yes      | Customer identifier                       |
| `serviceURL`               | `string`   | Yes      | URL of the recognition service            |
| `authorizationToken`       | `string`   | No       | Authorization token                       |
| `lang`                     | `string`   | No       | Language code for the UI                  |
| `theme`                    | `unknown`  | No       | Theme object                              |
| `disableSteps`             | `string[]` | No       | Steps to skip in the flow                 |
| `enableCameraFlash`        | `boolean`  | No       | Enable camera flash                       |
| `enableCameraInstructions` | `boolean`  | No       | Show camera instructions                  |
| `disableLogger`            | `boolean`  | No       | Disable internal logging                  |
| `disablePoweredBy`         | `boolean`  | No       | Hide the "Powered by" badge               |
| `enableWasmPthreads`       | `boolean`  | No       | Enable WASM pthreads                      |
| `operationID`              | `string`   | No       | Custom operation ID                       |
| `transactionData`          | `string`   | No       | Transaction data string                   |
