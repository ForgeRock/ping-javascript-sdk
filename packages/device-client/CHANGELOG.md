# @forgerock/device-client

## 2.5.0

### Patch Changes

- Updated dependencies []:
  - @forgerock/sdk-types@2.5.0

## 2.4.0

### Patch Changes

- Updated dependencies [[`1e808ba`](https://github.com/ForgeRock/ping-javascript-sdk/commit/1e808ba6bb02a3b3cc2397ca7446183fa6ae5d1b)]:
  - @forgerock/sdk-types@2.4.0

## 2.3.1

### Patch Changes

- Updated dependencies []:
  - @forgerock/sdk-types@2.3.1

## 2.3.0

### Patch Changes

- Updated dependencies []:
  - @forgerock/sdk-types@2.3.0

## 2.2.0

### Minor Changes

- [#816](https://github.com/ForgeRock/ping-javascript-sdk/pull/816) [`83bc16e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/83bc16e0d954e5c16e509ead6c01c4a9c8fc4b9b) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Removed the dependency on `@forgerock/javascript-sdk` from `device-client` and the e2e app.

  **BREAKING:** The `tokenStore` config now accepts a `CustomStorageObject` (from `@forgerock/sdk-types`) instead of the legacy `TokenStoreObject`. Custom token-store implementers must adapt: `get` now returns `Promise<string | null | GenericError>` instead of `Promise<Tokens>`. Usage of the `'sessionStorage'`/`'localStorage'` string values is unaffected.

### Patch Changes

- [#780](https://github.com/ForgeRock/ping-javascript-sdk/pull/780) [`1c154dd`](https://github.com/ForgeRock/ping-javascript-sdk/commit/1c154dd117895ec7bbf26d7c6e0ba89b8d47161f) Thanks [@ryanbas21](https://github.com/ryanbas21)! - fix the header to send ping-sdk instead of forgerock-sdk
- Updated dependencies []:
  - @forgerock/sdk-types@2.2.0

## 2.1.1

## 2.1.0

### Patch Changes

- [#564](https://github.com/ForgeRock/ping-javascript-sdk/pull/564) [`15d5af3`](https://github.com/ForgeRock/ping-javascript-sdk/commit/15d5af32310174296ae1513c95168c5e8336d668) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Update interfaces and types that are missing from exports

## 2.0.0

### Major Changes

- [#502](https://github.com/ForgeRock/ping-javascript-sdk/pull/502) [`9ad4062`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9ad406268dd568d8d6f6447a07b656e317a9da8d) Thanks [@ryanbas21](https://github.com/ryanbas21)! - releasing version 2 of the ping javascript sdk

### Minor Changes

- [#527](https://github.com/ForgeRock/ping-javascript-sdk/pull/527) [`bca228e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/bca228e7a9beb1991159c42a03e537c29687b6e6) Thanks [@ancheetah](https://github.com/ancheetah)! - Expose return types for clients

### Patch Changes

- [#543](https://github.com/ForgeRock/ping-javascript-sdk/pull/543) [`75e7891`](https://github.com/ForgeRock/ping-javascript-sdk/commit/75e7891f74495dac6ac42cd20b80a21eeb465652) Thanks [@ancheetah](https://github.com/ancheetah)! - Makes `realm` optional in device profile query

- [#526](https://github.com/ForgeRock/ping-javascript-sdk/pull/526) [`5a9ea40`](https://github.com/ForgeRock/ping-javascript-sdk/commit/5a9ea4079af4698f2d7df4bb5e7b40261aece15c) Thanks [@ancheetah](https://github.com/ancheetah)! - Update READMES. Fix types and comments.
