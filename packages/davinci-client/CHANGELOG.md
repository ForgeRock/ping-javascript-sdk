# @forgerock/davinci-client

## 2.5.0

### Minor Changes

- [#869](https://github.com/ForgeRock/ping-javascript-sdk/pull/869) [`170041d`](https://github.com/ForgeRock/ping-javascript-sdk/commit/170041d3d4f37a151cff171621f644cd491df6b5) Thanks [@eugeniobet-ping](https://github.com/eugeniobet-ping)! - Add `RecognizeCollector` to davinci-client for `RECOGNIZE` fields, and add a wire-safe `raw` snapshot to `RecognizeError` in the recognize package.

  The collector's `output.config` is normalized to recognize-client field names (`customer`, `operationID`, flattened `authorizationToken`) instead of the DaVinci wire names (`customerName`, `webSDKOptions.operationId`), so applications can pass the config to `recognize()` directly without remapping.

### Patch Changes

- [#879](https://github.com/ForgeRock/ping-javascript-sdk/pull/879) [`5ff7234`](https://github.com/ForgeRock/ping-javascript-sdk/commit/5ff7234e56a1fdfe0b0c12a94d0e085071de6001) Thanks [@ancheetah](https://github.com/ancheetah)! - Add interaction headers to DaVinci Client `resume` request to fix social login with third party cookies blocked
- Updated dependencies []:
  - @forgerock/sdk-logger@2.5.0
  - @forgerock/sdk-oidc@2.5.0
  - @forgerock/sdk-request-middleware@2.5.0
  - @forgerock/storage@2.5.0
  - @forgerock/sdk-types@2.5.0
  - @forgerock/sdk-utilities@2.5.0

## 2.4.0

### Patch Changes

- [#872](https://github.com/ForgeRock/ping-javascript-sdk/pull/872) [`29e6b3e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/29e6b3e24910b555a7a44a0646a37d1b33895a29) Thanks [@ancheetah](https://github.com/ancheetah)! - Fixed challenge endpoint url builder by adding support for custom domains
- Updated dependencies [[`1e808ba`](https://github.com/ForgeRock/ping-javascript-sdk/commit/1e808ba6bb02a3b3cc2397ca7446183fa6ae5d1b)]:
  - @forgerock/sdk-oidc@2.4.0
  - @forgerock/sdk-types@2.4.0
  - @forgerock/sdk-logger@2.4.0
  - @forgerock/storage@2.4.0
  - @forgerock/sdk-utilities@2.4.0
  - @forgerock/sdk-request-middleware@2.4.0

## 2.3.1

### Patch Changes

- Updated dependencies []:
  - @forgerock/sdk-logger@2.3.1
  - @forgerock/sdk-oidc@2.3.1
  - @forgerock/sdk-request-middleware@2.3.1
  - @forgerock/storage@2.3.1
  - @forgerock/sdk-types@2.3.1
  - @forgerock/sdk-utilities@2.3.1

## 2.3.0

### Patch Changes

- Updated dependencies []:
  - @forgerock/sdk-logger@2.3.0
  - @forgerock/sdk-oidc@2.3.0
  - @forgerock/sdk-request-middleware@2.3.0
  - @forgerock/storage@2.3.0
  - @forgerock/sdk-types@2.3.0
  - @forgerock/sdk-utilities@2.3.0

## 2.2.0

### Minor Changes

- [#759](https://github.com/ForgeRock/ping-javascript-sdk/pull/759) [`729c355`](https://github.com/ForgeRock/ping-javascript-sdk/commit/729c355ae3ef0f24bc748e87efeb0574ea94121e) Thanks [@ancheetah](https://github.com/ancheetah)! - re-export JSON client config helpers from respective client packages

- [#727](https://github.com/ForgeRock/ping-javascript-sdk/pull/727) [`fc0caf2`](https://github.com/ForgeRock/ping-javascript-sdk/commit/fc0caf22e3bd34df3005a3905a210e7385372fde) Thanks [@ancheetah](https://github.com/ancheetah)! - Add MetadataCollector support

- [#730](https://github.com/ForgeRock/ping-javascript-sdk/pull/730) [`8b9ffbd`](https://github.com/ForgeRock/ping-javascript-sdk/commit/8b9ffbdfa673571cac58118d54f86af680bc4299) Thanks [@ancheetah](https://github.com/ancheetah)! - Catch FIDO/WebAuthn DOMExceptions and send them to DaVinci

### Patch Changes

- [#753](https://github.com/ForgeRock/ping-javascript-sdk/pull/753) [`e1b8adb`](https://github.com/ForgeRock/ping-javascript-sdk/commit/e1b8adbc791de77d011b20f71080f6e5482c77c5) Thanks [@ancheetah](https://github.com/ancheetah)! - Refactor node reducer updater to remove throws
- Updated dependencies [[`1c154dd`](https://github.com/ForgeRock/ping-javascript-sdk/commit/1c154dd117895ec7bbf26d7c6e0ba89b8d47161f)]:
  - @forgerock/sdk-utilities@2.2.0
  - @forgerock/sdk-oidc@2.2.0
  - @forgerock/sdk-logger@2.2.0
  - @forgerock/sdk-request-middleware@2.2.0
  - @forgerock/storage@2.2.0
  - @forgerock/sdk-types@2.2.0

## 2.1.1

### Patch Changes

- Updated dependencies []:
  - @forgerock/sdk-logger@2.1.1
  - @forgerock/sdk-oidc@2.1.1
  - @forgerock/sdk-request-middleware@2.1.1
  - @forgerock/storage@2.1.1
  - @forgerock/sdk-types@2.1.1
  - @forgerock/sdk-utilities@2.1.1

## 2.1.0

### Minor Changes

- [#698](https://github.com/ForgeRock/ping-javascript-sdk/pull/698) [`da0521e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/da0521e5b503ba2004cfb4e5ecec3ac42d511f5d) Thanks [@vatsalparikh](https://github.com/vatsalparikh)! - Add `ImageCollector` for rendering `IMAGE` form fields from PingOne Forms.

- [#572](https://github.com/ForgeRock/ping-javascript-sdk/pull/572) [`eafe277`](https://github.com/ForgeRock/ping-javascript-sdk/commit/eafe27750c89e616679061461e6b4ebea4e25ef7) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Add `ValidatedPasswordCollector` alongside `PasswordCollector`. The reducer routes by `field.type`: `PASSWORD` always produces a `PasswordCollector`, `PASSWORD_VERIFY` always produces a `ValidatedPasswordCollector`. `ValidatedPasswordCollector.output.passwordPolicy` carries the embedded policy from the field; when the field has no policy, an empty policy object is emitted and the validator treats it as no rules. Consumers can render password requirements directly from the collector.

  Both collectors now expose a `verify: boolean` on `output` (defaults to `false`), propagated from the field when the server sends `verify: true`.

  `store.validate(collector)` accepts a `ValidatedPasswordCollector` and returns a validator that enforces the policy's length, unique-character, repeated-character, and per-charset minimum rules. Passing a `PasswordCollector` returns the standard "cannot be validated" error.

- [#562](https://github.com/ForgeRock/ping-javascript-sdk/pull/562) [`63e94aa`](https://github.com/ForgeRock/ping-javascript-sdk/commit/63e94aa47114eee07846d5e90b47c1649190df4c) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Add QR code collector support to davinci-client

- [#573](https://github.com/ForgeRock/ping-javascript-sdk/pull/573) [`77ecd01`](https://github.com/ForgeRock/ping-javascript-sdk/commit/77ecd019d569f059d2dc34592ebe9fb308003b0b) Thanks [@ancheetah](https://github.com/ancheetah)! - A new PhoneNumberExtensionCollector has been added to support phone number fields that include an extension. When a DaVinci PHONE_NUMBER field has showExtension: true, the SDK now produces a PhoneNumberExtensionCollector instead of a PhoneNumberCollector.

- [#563](https://github.com/ForgeRock/ping-javascript-sdk/pull/563) [`ec39137`](https://github.com/ForgeRock/ping-javascript-sdk/commit/ec3913769fbd1572f09fdf3fd45dcb61e84866c9) Thanks [@ancheetah](https://github.com/ancheetah)! - Adds `pollStatus()` method and `PollingCollector` to `@forgerock/davinci-client` for polling support in DaVinci flows.

  Pass a `PollingCollector` to `davinciClient.pollStatus(collector)` to get a poller function. The polling mode is detected automatically from the collector:
  - **Challenge polling**: Periodically calls the `/status` endpoint until the challenge is resolved.
  - **Continue polling**: Performs a delay and returns a status based on remaining poll retries. Call the returned poller function repeatedly in a loop until it resolves with the next node in the flow or an error.

  Adds ability to intercept the polling request with middleware.

- [#568](https://github.com/ForgeRock/ping-javascript-sdk/pull/568) [`df2e9e2`](https://github.com/ForgeRock/ping-javascript-sdk/commit/df2e9e24ec906bf3275ee317821e289dc1ac8460) Thanks [@ryanbas21](https://github.com/ryanbas21)! - A new `ReadOnlyCollector.output.richContent` property is always present and contains the structured link data when a LABEL field includes `richContent`. Its shape is `CollectorRichContent` — a template string with `{{key}}` placeholders (`content`) and a validated `replacements` array (`ValidatedReplacement[]`). When no `richContent` is present, `replacements` is an empty array.

  **New type exports**: `RichContentLink`, `ValidatedReplacement`, `CollectorRichContent`

- [#684](https://github.com/ForgeRock/ping-javascript-sdk/pull/684) [`4fe7bfe`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4fe7bfeba94627eed14f787c73384aed34be80ff) Thanks [@SteinGabriel](https://github.com/SteinGabriel)! - Add unified cross-platform SDK configuration support

  New utility functions in `@forgerock/sdk-utilities` convert the cross-platform unified JSON config schema into each client's native config shape. Validation and mapping are owned entirely by the utilities layer — client factories remain typed to their existing config interfaces.

  **New in `@forgerock/sdk-utilities`:**
  - `makeOidcConfig(json)` — validates and maps unified JSON → `OidcConfig`; throws on invalid input
  - `makeJourneyConfig(json)` — validates and maps unified JSON → `JourneyClientConfig`; throws on invalid input
  - `makeDavinciConfig(json)` — validates and maps unified JSON → `DaVinciConfig`; throws on invalid input
  - `UnifiedSdkConfig`, `UnifiedOidcConfig`, `UnifiedJourneyConfig` types
  - `validateUnifiedSdkConfig` / `validateUnifiedOidcConfig` — pure validation returning `Either<T, ConfigValidationError[]>`
  - `unifiedToOidcConfig`, `unifiedToJourneyConfig`, `unifiedToDavinciConfig` — pure mappers returning `Either<T, ConfigValidationError>`
  - `AuthDisplayValue`, `AuthPromptValue` types (canonical source — shared between `OidcConfig` and `GetAuthorizationUrlOptions`)

  **Usage:**

  ```ts
  import { makeDavinciConfig } from '@forgerock/sdk-utilities';

  const client = await davinci({ config: makeDavinciConfig(unifiedJsonConfig) });
  ```

  **New in `@forgerock/sdk-types`:**
  - `OidcConfig`, `JourneyClientConfig`, `DaVinciConfig` moved here as canonical types (previously mirrored in `sdk-utilities` as `Mapped*` types)
  - `AuthDisplayValue`, `AuthPromptValue` types added (renamed from `OidcDisplayValue`/`OidcPromptValue`)
  - `GetAuthorizationUrlOptions` extended with `loginHint`, `nonce`, `display`, `uiLocales`, `acrValues`; `prompt` widened to include `'select_account'`

  **Updated in `@forgerock/sdk-logger`:**
  - `LogLevel` now re-exported from `@forgerock/sdk-types` (single source of truth); runtime behaviour unchanged

  **New in `@forgerock/sdk-oidc`:**
  - `buildAuthorizeParams` forwards all new OIDC authorize params into the URL

  **New in `@forgerock/oidc-client`:**
  - `endSession` appends `post_logout_redirect_uri` when `signOutRedirectUri` is set on config
  - Authorize URL construction forwards `loginHint`, `state`, `nonce`, `display`, `prompt`, `uiLocales`, `acrValues`, `additionalParameters` from config

  **New in `@forgerock/journey-client`:**
  - No API change — consume `makeJourneyConfig` at call-site to use unified JSON config

  **New in `@forgerock/davinci-client`:**
  - No API change — consume `makeDavinciConfig` at call-site to use unified JSON config

- [#579](https://github.com/ForgeRock/ping-javascript-sdk/pull/579) [`6c13d93`](https://github.com/ForgeRock/ping-javascript-sdk/commit/6c13d93db76fa1c8d19382909bea34cb0b80f4cf) Thanks [@ancheetah](https://github.com/ancheetah)! - Support form agreements with additional `title` property ReadOnlyCollector

- [#629](https://github.com/ForgeRock/ping-javascript-sdk/pull/629) [`aa4bae9`](https://github.com/ForgeRock/ping-javascript-sdk/commit/aa4bae98c548a4f02ce92192616f6ef9dea422fb) Thanks [@ancheetah](https://github.com/ancheetah)! - Adds support for the SINGLE_CHECKBOX field. A new ValidatedBooleanCollector interface was introduced including validation support for required checkboxes and updater support for booleans. A BooleanCollector was also added for parity in the case that no validation is required.

  **Type improvements**
  - `SingleValueCollectorWithValue<T, V>` and `ValidatedSingleValueCollectorWithValue<T, V>` are now generic over their value type (`V`, defaults to `string`), replacing the loose `string | number | boolean` union
  - `ValidatedBooleanCollector` interface extends `ValidatedSingleValueCollectorWithValue`, intersecting `output` with `appearance: string` and `richContent?: CollectorRichContent`
  - `Validator` is now generic over collector type `T`, replacing the hardcoded `string` input with `CollectorValueType<T>` — so validators receive the value type that matches their collector (e.g. `boolean` for `ValidatedBooleanCollector`, `string` for text collectors) rather than always `string`

- [#631](https://github.com/ForgeRock/ping-javascript-sdk/pull/631) [`15d616d`](https://github.com/ForgeRock/ping-javascript-sdk/commit/15d616d665ed6daec7c55fdcdcfe7256972a805c) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Add support for PAR in oidc-client requests for redirect flows

### Patch Changes

- [#564](https://github.com/ForgeRock/ping-javascript-sdk/pull/564) [`15d5af3`](https://github.com/ForgeRock/ping-javascript-sdk/commit/15d5af32310174296ae1513c95168c5e8336d668) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Update interfaces and types that are missing from exports

- [#637](https://github.com/ForgeRock/ping-javascript-sdk/pull/637) [`3a554c9`](https://github.com/ForgeRock/ping-javascript-sdk/commit/3a554c924adc1aa6b6e5c2c760e4de246dc7dcb6) Thanks [@ancheetah](https://github.com/ancheetah)! - Fixed collector value types and simplified node reducer imports

  ### `client.types.ts`
  - Added `CollectorValueTypes` union type; replaces inline unions in `updateCollectorValues` action payload (`node.reducer.ts`) and the `update` method return closure (`client.store.ts`).
  - Rewrote `CollectorValueType<T>` conditional type: grouped branches by return type (string, boolean, string[], specialized, category catch-alls), added `never` for `ActionCollector` and `NoValueCollector`, and added a `SingleValueAutoCollector` catch-all.

  ### `node.reducer.ts` / `client.store.ts`
  - Replaced ~30 individual collector type imports with `Collectors` (from `node.types`) and `CollectorValueTypes` (from `client.types`), collapsing verbose inline union annotations to single-type references.

- [#719](https://github.com/ForgeRock/ping-javascript-sdk/pull/719) [`2f91101`](https://github.com/ForgeRock/ping-javascript-sdk/commit/2f91101187ffaced377cd34a880cfe5d59c7e916) Thanks [@vatsalparikh](https://github.com/vatsalparikh)! - Fix RTK Query cache lookups in `cache.getLatestResponse()` and `cache.getResponseWithId()`.

- Updated dependencies [[`ec39137`](https://github.com/ForgeRock/ping-javascript-sdk/commit/ec3913769fbd1572f09fdf3fd45dcb61e84866c9), [`d849256`](https://github.com/ForgeRock/ping-javascript-sdk/commit/d849256768abea11d8e034fb982ae4220a5b7801), [`4fe7bfe`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4fe7bfeba94627eed14f787c73384aed34be80ff), [`15d616d`](https://github.com/ForgeRock/ping-javascript-sdk/commit/15d616d665ed6daec7c55fdcdcfe7256972a805c)]:
  - @forgerock/sdk-request-middleware@2.1.0
  - @forgerock/storage@2.1.0
  - @forgerock/sdk-logger@2.1.0
  - @forgerock/sdk-oidc@2.1.0
  - @forgerock/sdk-utilities@2.1.0
  - @forgerock/sdk-types@2.1.0

## 2.0.0

### Major Changes

- [#502](https://github.com/ForgeRock/ping-javascript-sdk/pull/502) [`9ad4062`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9ad406268dd568d8d6f6447a07b656e317a9da8d) Thanks [@ryanbas21](https://github.com/ryanbas21)! - releasing version 2 of the ping javascript sdk

### Patch Changes

- [#510](https://github.com/ForgeRock/ping-javascript-sdk/pull/510) [`3c63979`](https://github.com/ForgeRock/ping-javascript-sdk/commit/3c63979f83486e0914b61b6accfd5345e6eff152) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Fix error handling in storage client and davinci-client
  - Add `isGenericError` type guard to sdk-utilities for runtime error validation
  - Fix storage client to properly catch errors from custom storage implementations, honoring the errors-as-values contract
  - Improve davinci-client error handling to use explicit error checks instead of try-catch

- [#504](https://github.com/ForgeRock/ping-javascript-sdk/pull/504) [`7834cde`](https://github.com/ForgeRock/ping-javascript-sdk/commit/7834cde01f4537492d38251165c557320ac1fd85) Thanks [@ancheetah](https://github.com/ancheetah)! - Improve FIDO module error handling when no options

- [#525](https://github.com/ForgeRock/ping-javascript-sdk/pull/525) [`9a8ca14`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9a8ca14e1bd4dd6c81d3f7726c888b1d4e0252fb) Thanks [@ryanbas21](https://github.com/ryanbas21)! - ### @forgerock/journey-client

  Add well-known OIDC endpoint discovery support. The journey client can now fetch configuration from the `.well-known/openid-configuration` endpoint. The realm path can be automatically inferred from the well-known issuer URL.

  ### @forgerock/sdk-oidc

  Add shared well-known module with RTK Query API for OIDC endpoint discovery:
  - `wellknownApi` - RTK Query API for fetching well-known configuration
  - `createWellknownSelector` - Selector factory for cached well-known data
  - `createWellknownError` - Typed error creation from fetch failures
  - Re-exports pure utilities from `@forgerock/sdk-utilities`

  ### @forgerock/sdk-utilities

  Add pure well-known utilities:
  - `inferRealmFromIssuer` - Extract realm path from AM issuer URLs
  - `isValidWellknownUrl` - Validate well-known URLs (HTTPS required, HTTP allowed for localhost)

  ### @forgerock/davinci-client

  Refactored to use shared well-known module from `@forgerock/sdk-oidc`.

  ### @forgerock/oidc-client

  Refactored to use shared well-known module from `@forgerock/sdk-oidc`.

- [#526](https://github.com/ForgeRock/ping-javascript-sdk/pull/526) [`5a9ea40`](https://github.com/ForgeRock/ping-javascript-sdk/commit/5a9ea4079af4698f2d7df4bb5e7b40261aece15c) Thanks [@ancheetah](https://github.com/ancheetah)! - Update READMES. Fix types and comments.

- Updated dependencies [[`3c63979`](https://github.com/ForgeRock/ping-javascript-sdk/commit/3c63979f83486e0914b61b6accfd5345e6eff152), [`ad81c13`](https://github.com/ForgeRock/ping-javascript-sdk/commit/ad81c13ab2b863be46a98803e48754b0e2b3746b), [`9ad4062`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9ad406268dd568d8d6f6447a07b656e317a9da8d), [`9a8ca14`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9a8ca14e1bd4dd6c81d3f7726c888b1d4e0252fb), [`5a9ea40`](https://github.com/ForgeRock/ping-javascript-sdk/commit/5a9ea4079af4698f2d7df4bb5e7b40261aece15c)]:
  - @forgerock/sdk-utilities@2.0.0
  - @forgerock/storage@2.0.0
  - @forgerock/sdk-logger@2.0.0
  - @forgerock/sdk-oidc@2.0.0
  - @forgerock/sdk-request-middleware@2.0.0
  - @forgerock/sdk-types@2.0.0

## 1.3.0

### Minor Changes

- [#348](https://github.com/ForgeRock/ping-javascript-sdk/pull/348) [`beb349a`](https://github.com/ForgeRock/ping-javascript-sdk/commit/beb349a9a13e7bb8fbad35bf9bda9e340545cffa) Thanks [@cerebrl](https://github.com/cerebrl)! - Implemented token exchange within OIDC Client

- [#340](https://github.com/ForgeRock/ping-javascript-sdk/pull/340) [`0fa522a`](https://github.com/ForgeRock/ping-javascript-sdk/commit/0fa522ab734a9b5adf41883abf25fa8600aaf6a9) Thanks [@ancheetah](https://github.com/ancheetah)! - Implemented Ping Protect collector

- [#396](https://github.com/ForgeRock/ping-javascript-sdk/pull/396) [`036f495`](https://github.com/ForgeRock/ping-javascript-sdk/commit/036f4952f959e3eedb8e0c88a5043dd2448ad6ca) Thanks [@ancheetah](https://github.com/ancheetah)! - Added support for pre-filled phone number and country code

- [#468](https://github.com/ForgeRock/ping-javascript-sdk/pull/468) [`fd14ca9`](https://github.com/ForgeRock/ping-javascript-sdk/commit/fd14ca943d3d08911846a122fc3d7b1ee8716aca) Thanks [@ancheetah](https://github.com/ancheetah)! - Adds FIDO feature module to `@forgerock/davinci-client` package

- [#428](https://github.com/ForgeRock/ping-javascript-sdk/pull/428) [`b327c79`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b327c79c8dfc4bd7d97008ff81a27f8f922bf5cd) Thanks [@ancheetah](https://github.com/ancheetah)! - Added WebAuthn/FIDO2 collectors

### Patch Changes

- [#413](https://github.com/ForgeRock/ping-javascript-sdk/pull/413) [`9213bb9`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9213bb9299ade800e8482f4904a8620c47d27ad2) Thanks [@ancheetah](https://github.com/ancheetah)! - Exposes `required` and `validatePhoneNumber` properties on collectors

- [#363](https://github.com/ForgeRock/ping-javascript-sdk/pull/363) [`6c06e70`](https://github.com/ForgeRock/ping-javascript-sdk/commit/6c06e709a7aa503cda2e4f2b923cace1abcebd3c) Thanks [@cerebrl](https://github.com/cerebrl)! - Implement OIDC logout and user info request; includes type updates and global error type

- Updated dependencies [[`b0f4368`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b0f4368637a788c5472587f5232678312a7eabfe), [`beb349a`](https://github.com/ForgeRock/ping-javascript-sdk/commit/beb349a9a13e7bb8fbad35bf9bda9e340545cffa), [`dc4d4bd`](https://github.com/ForgeRock/ping-javascript-sdk/commit/dc4d4bdb5aa781660de631f45b22620e400d9f4a), [`7ffa428`](https://github.com/ForgeRock/ping-javascript-sdk/commit/7ffa428b0fda63d978e181cd5c9150777d863f40), [`6c06e70`](https://github.com/ForgeRock/ping-javascript-sdk/commit/6c06e709a7aa503cda2e4f2b923cace1abcebd3c), [`93595d2`](https://github.com/ForgeRock/ping-javascript-sdk/commit/93595d265234cd149ff76dbac20e3e1031c3ef5f), [`fd14ca9`](https://github.com/ForgeRock/ping-javascript-sdk/commit/fd14ca943d3d08911846a122fc3d7b1ee8716aca), [`b0f4368`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b0f4368637a788c5472587f5232678312a7eabfe), [`ef4ab6f`](https://github.com/ForgeRock/ping-javascript-sdk/commit/ef4ab6ffb8ba3179d9fc11442986d38448a5d0f2), [`b0f4368`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b0f4368637a788c5472587f5232678312a7eabfe)]:
  - @forgerock/storage@1.3.0
  - @forgerock/sdk-oidc@1.3.0
  - @forgerock/sdk-types@1.3.0
  - @forgerock/sdk-logger@1.3.0
  - @forgerock/sdk-request-middleware@1.3.0

## 1.2.0

### Minor Changes

- [#299](https://github.com/ForgeRock/ping-javascript-sdk/pull/299) [`629d3e0`](https://github.com/ForgeRock/ping-javascript-sdk/commit/629d3e00fbdffce254987c25b1183d8ac4d1b5c5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - provide a client type that handles the awaiting of the davinci client initalization and a type for handling getClient call so consumers have the type available easily

- [#293](https://github.com/ForgeRock/ping-javascript-sdk/pull/293) [`95d6bb9`](https://github.com/ForgeRock/ping-javascript-sdk/commit/95d6bb9db24bcbbccf29f415504840c6cc3faff3) Thanks [@cerebrl](https://github.com/cerebrl)! - Implement the logger module to DaVinci Client

- [#262](https://github.com/ForgeRock/ping-javascript-sdk/pull/262) [`e38b49e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/e38b49ebd29c304cb362d77e3e9862217f1cc17a) Thanks [@cerebrl](https://github.com/cerebrl)! - Add support for MFA OTP field support with added collectors

- [#246](https://github.com/ForgeRock/ping-javascript-sdk/pull/246) [`0d54b34`](https://github.com/ForgeRock/ping-javascript-sdk/commit/0d54b3461443fcf5c5071a08578f2d418f066073) Thanks [@cerebrl](https://github.com/cerebrl)! - created effects type packages, logger, oidc, and request middleware

- [#270](https://github.com/ForgeRock/ping-javascript-sdk/pull/270) [`4756348`](https://github.com/ForgeRock/ping-javascript-sdk/commit/475634870558309cf28fd3848a180e9753f0a9a0) Thanks [@cerebrl](https://github.com/cerebrl)! - Implemented phone number collector to support phone number field

### Patch Changes

- [#312](https://github.com/ForgeRock/ping-javascript-sdk/pull/312) [`5d71457`](https://github.com/ForgeRock/ping-javascript-sdk/commit/5d714577f4a508fa37afc2161880affd4ab2127f) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Fixes the device-fields which were changed to options on the object

- [#322](https://github.com/ForgeRock/ping-javascript-sdk/pull/322) [`9a03632`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9a03632e044a325da9bdf4073446c465bb34b2fd) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Return a url from the externalIdp function for app developers to use to redirect their url

- [#270](https://github.com/ForgeRock/ping-javascript-sdk/pull/270) [`4756348`](https://github.com/ForgeRock/ping-javascript-sdk/commit/475634870558309cf28fd3848a180e9753f0a9a0) Thanks [@cerebrl](https://github.com/cerebrl)! - Fixed bugs related to device auth and registration

- [#277](https://github.com/ForgeRock/ping-javascript-sdk/pull/277) [`fb041e0`](https://github.com/ForgeRock/ping-javascript-sdk/commit/fb041e04804adcc8404262b790d10b98c9e46e79) Thanks [@ryanbas21](https://github.com/ryanbas21)! - error states should be cleared from state when a successful next or success node was processed

- [#267](https://github.com/ForgeRock/ping-javascript-sdk/pull/267) [`12179a1`](https://github.com/ForgeRock/ping-javascript-sdk/commit/12179a14a6fc8cba9af34bbc0f3dc87d4319e183) Thanks [@ryanbas21](https://github.com/ryanbas21)! - update type misalignments and fallback to `continue` state when there is no state given

- [#331](https://github.com/ForgeRock/ping-javascript-sdk/pull/331) [`d9dc175`](https://github.com/ForgeRock/ping-javascript-sdk/commit/d9dc1753a07216d07acab5c083daa5a1ee487be3) Thanks [@ryanbas21](https://github.com/ryanbas21)! - export the InternalErrorResponse type

- [#332](https://github.com/ForgeRock/ping-javascript-sdk/pull/332) [`0ea7df7`](https://github.com/ForgeRock/ping-javascript-sdk/commit/0ea7df728c7175ec6aee1d7208063db4947155bb) Thanks [@ryanbas21](https://github.com/ryanbas21)! - add-back-node-states-api

- Updated dependencies [[`04b506c`](https://github.com/ForgeRock/ping-javascript-sdk/commit/04b506c2016324dffeba3a473bfc705843ac3e41), [`0d54b34`](https://github.com/ForgeRock/ping-javascript-sdk/commit/0d54b3461443fcf5c5071a08578f2d418f066073), [`50fd7fa`](https://github.com/ForgeRock/ping-javascript-sdk/commit/50fd7fab9f0dd893528e85cb15f1ba6fdc1fe3e8), [`95d6bb9`](https://github.com/ForgeRock/ping-javascript-sdk/commit/95d6bb9db24bcbbccf29f415504840c6cc3faff3)]:
  - @forgerock/sdk-oidc@1.2.0
  - @forgerock/sdk-types@1.2.0
  - @forgerock/sdk-request-middleware@1.2.0
  - @forgerock/sdk-logger@1.2.0
  - @forgerock/storage@1.2.0

## 1.1.0

### Minor Changes

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - adding support for fields in DROPDOWN, CHECKBOX, COMBOBOX, RADIO, FLOW_LINK.

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Introduce request middleware feature to DaVinci Client

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - add support for default data, add support for multivalue/multiselector

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Add support for label and password validate field components

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - adds the ability to call start with query parameters which are appended to the /authorize call

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Replace less valuable `details` property from error with `collectors`

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - add social-login feature to davinci-client

### Patch Changes

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - handle formData lookup with more saftey in case it is not in response

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - fix return value for social-login

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Updated dependency `@forgerock/javascript-sdk` to `4.7.0`.

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Error node is now submittable and a user can recover more gracefully from an error state

- [#238](https://github.com/ForgeRock/ping-javascript-sdk/pull/238) [`4ec7a2e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4ec7a2eaa468e990ba7ad7dc2e241995694380e5) Thanks [@ryanbas21](https://github.com/ryanbas21)! - fixes the checks to determine what node state we are in based on the response from p1

## 1.0.0

### Major Changes

- [#522](https://github.com/ForgeRock/forgerock-javascript-sdk/pull/522) [`6b007a6`](https://github.com/ForgeRock/forgerock-javascript-sdk/commit/6b007a638901af05104e92bc78c11a088afb34f1) Thanks [@ryanbas21](https://github.com/ryanbas21)! - 1.0 Release of davinci-client

## 0.1.3

### Patch Changes

- [#518](https://github.com/ForgeRock/forgerock-javascript-sdk/pull/518) [`03e4e84`](https://github.com/ForgeRock/forgerock-javascript-sdk/commit/03e4e849b7889124f3fca59a844d54c82cc47367) Thanks [@ryanbas21](https://github.com/ryanbas21)! - remove the format check for ci

- [#520](https://github.com/ForgeRock/forgerock-javascript-sdk/pull/520) [`3563b77`](https://github.com/ForgeRock/forgerock-javascript-sdk/commit/3563b77855a8d5e140e6de1f9801e53fb6504ba3) Thanks [@ryanbas21](https://github.com/ryanbas21)! - explicitly add access public

## 0.1.2

### Patch Changes

- [#518](https://github.com/ForgeRock/forgerock-javascript-sdk/pull/518) [`03e4e84`](https://github.com/ForgeRock/forgerock-javascript-sdk/commit/03e4e849b7889124f3fca59a844d54c82cc47367) Thanks [@ryanbas21](https://github.com/ryanbas21)! - remove the format check for ci

- [#516](https://github.com/ForgeRock/forgerock-javascript-sdk/pull/516) [`5eaa7ec`](https://github.com/ForgeRock/forgerock-javascript-sdk/commit/5eaa7ecc4da81ceda1ba8418e4f9969f09bc76b1) Thanks [@ryanbas21](https://github.com/ryanbas21)! - chore: fix-version-formatting

## 0.1.1

### Patch Changes

- [#514](https://github.com/ForgeRock/forgerock-javascript-sdk/pull/514) [`dee377f`](https://github.com/ForgeRock/forgerock-javascript-sdk/commit/dee377fdbba7c7be9ea7c5bc3e3739eb75b9c02c) Thanks [@ryanbas21](https://github.com/ryanbas21)! - fix-versioning-format

## 0.1.0

### Minor Changes

- [#509](https://github.com/ForgeRock/forgerock-javascript-sdk/pull/509) [`958ba10`](https://github.com/ForgeRock/forgerock-javascript-sdk/commit/958ba101b37efab1ba5cb0afe4b6c870f8f4ef36) Thanks [@ryanbas21](https://github.com/ryanbas21)! - fix the type for the single value collector output. make it a union so it narrows and either has a url or does not have a url

### Patch Changes

- [#493](https://github.com/ForgeRock/forgerock-javascript-sdk/pull/493) [`70de27a`](https://github.com/ForgeRock/forgerock-javascript-sdk/commit/70de27aa322154f36d52e5b3a21cdc9c94a2ec92) Thanks [@ryanbas21](https://github.com/ryanbas21)! - refactor to improve type inference. use the wellknown endpoint to derive all the endpoints for the server, rather than using the baseurl

- [#491](https://github.com/ForgeRock/forgerock-javascript-sdk/pull/491) [`2b7e983`](https://github.com/ForgeRock/forgerock-javascript-sdk/commit/2b7e98352b6b264af086791b33a64ee409e15944) Thanks [@ryanbas21](https://github.com/ryanbas21)! - use async config options instead of configoptions
