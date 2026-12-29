# @forgerock/journey-client

## 2.5.0

### Patch Changes

- Updated dependencies []:
  - @forgerock/sdk-logger@2.5.0
  - @forgerock/sdk-oidc@2.5.0
  - @forgerock/sdk-request-middleware@2.5.0
  - @forgerock/storage@2.5.0
  - @forgerock/sdk-types@2.5.0
  - @forgerock/sdk-utilities@2.5.0

## 2.4.0

### Patch Changes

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

### Minor Changes

- [#762](https://github.com/ForgeRock/ping-javascript-sdk/pull/762) [`52ef91a`](https://github.com/ForgeRock/ping-javascript-sdk/commit/52ef91a91ac756bc8c79a4649380b4c343033daf) Thanks [@vatsalparikh](https://github.com/vatsalparikh)! - Add AM server-side conditional mediation check to `WebAuthn.isConditionalMediationSupported` and export custom storage config types from oidc-client

- [#745](https://github.com/ForgeRock/ping-javascript-sdk/pull/745) [`39e72a3`](https://github.com/ForgeRock/ping-javascript-sdk/commit/39e72a356c33d058e6b01cc06565fb8d349e0566) Thanks [@eugeniobet-ping](https://github.com/eugeniobet-ping)! - Add support for PingOne Recognize enrollment and authentication callbacks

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

### Patch Changes

- [#722](https://github.com/ForgeRock/ping-javascript-sdk/pull/722) [`69eec27`](https://github.com/ForgeRock/ping-javascript-sdk/commit/69eec27436007bf22aa6b3b6a0819ac9e1b15477) Thanks [@ryanbas21](https://github.com/ryanbas21)! - export create-journey-step so it's easy to deserialize a step after it's been serialized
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

- [#633](https://github.com/ForgeRock/ping-javascript-sdk/pull/633) [`dcb54b2`](https://github.com/ForgeRock/ping-javascript-sdk/commit/dcb54b27323aef3ce5f08286b8067d53476c03cc) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Expose `subscribe` method on journey and oidc client instances, consistent with davinci-client. Allows consumers to listen for store state changes.

- [#581](https://github.com/ForgeRock/ping-javascript-sdk/pull/581) [`07015a2`](https://github.com/ForgeRock/ping-javascript-sdk/commit/07015a2679081cd273b135ed33b7847ff107cf02) Thanks [@vatsalparikh](https://github.com/vatsalparikh)! - Add WebAuthn conditional mediation (passkey autofill) support.
  - `WebAuthn.authenticate(step, signal?)` derives mediation from WebAuthn metadata (`meta.mediation`).
  - When `meta.mediation` is `'conditional'`, an `AbortSignal` is used (caller-provided if present, otherwise created by the SDK).
  - If conditional mediation is requested but not supported, `authenticate()` throws `NotSupportedError` (and the existing error handling sets the hidden outcome to `unsupported`).
  - Adds `WebAuthn.isConditionalMediationSupported()` helper, docs, and unit tests.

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

### Patch Changes

- [#630](https://github.com/ForgeRock/ping-javascript-sdk/pull/630) [`5f55b08`](https://github.com/ForgeRock/ping-javascript-sdk/commit/5f55b08b0f46f70f36095f1f0009b7d3e456cb03) Thanks [@vatsalparikh](https://github.com/vatsalparikh)! - patch @forgerock/journey-client: export PolicyParams from journey-client/types

- [#564](https://github.com/ForgeRock/ping-javascript-sdk/pull/564) [`15d5af3`](https://github.com/ForgeRock/ping-javascript-sdk/commit/15d5af32310174296ae1513c95168c5e8336d668) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Update interfaces and types that are missing from exports

- [#583](https://github.com/ForgeRock/ping-javascript-sdk/pull/583) [`b081582`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b0815826304b0bb05fd94391ce1d4edf4b3df8e0) Thanks [@vatsalparikh](https://github.com/vatsalparikh)! - Restore legacy resume() redirect query-param handling.

  resume() now parses and forwards additional URL params (error, errorCode, errorMessage, nonce, RelayState, scope, suspendedId) and uses authIndexValue as a fallback journey value.

- [#557](https://github.com/ForgeRock/ping-javascript-sdk/pull/557) [`5fe2f41`](https://github.com/ForgeRock/ping-javascript-sdk/commit/5fe2f4157249111d77b7d29d09535e56f79120cf) Thanks [@ryanbas21](https://github.com/ryanbas21)! - Extend `JourneyClientConfig` from `AsyncLegacyConfigOptions` so the same config object can be shared across journey-client, davinci-client, and oidc-client
  - `clientId`, `scope`, `redirectUri`, and other inherited properties are now accepted but ignored — a warning is logged when they are provided
  - `serverConfig.wellknown` remains required

- [#578](https://github.com/ForgeRock/ping-javascript-sdk/pull/578) [`096733d`](https://github.com/ForgeRock/ping-javascript-sdk/commit/096733df543a6fa2e9468873677ab2f350aade36) Thanks [@SteinGabriel](https://github.com/SteinGabriel)! - Support `signalsInitializationOptions` pass-through config from AM in `PingOneProtectInitializeCallback`.
  - `getConfig()` detects `signalsInitializationOptions` in the callback output; if it is a valid plain object, returns it directly as `SignalsInitializationOptions`
  - Falls back to the existing `ProtectConfig` construction when the property is absent or invalid (null, string, array)
  - `protect()` now accepts `ProtectConfig | SignalsInitializationOptions` so the pass-through config flows in without type assertions
  - Updates vendored Signals SDK from v5.6.0w to v5.6.9w

- [#670](https://github.com/ForgeRock/ping-javascript-sdk/pull/670) [`832ce89`](https://github.com/ForgeRock/ping-javascript-sdk/commit/832ce898915238ab5c92016e50ee3e78c9d1af3c) Thanks [@vatsalparikh](https://github.com/vatsalparikh)! - Return `JourneyLoginFailure` by hitting the previously-unreached `LoginFailure` branch when `start()`/`next()` receives a failure payload with a login failure `code`

- Updated dependencies [[`ec39137`](https://github.com/ForgeRock/ping-javascript-sdk/commit/ec3913769fbd1572f09fdf3fd45dcb61e84866c9), [`d849256`](https://github.com/ForgeRock/ping-javascript-sdk/commit/d849256768abea11d8e034fb982ae4220a5b7801), [`4fe7bfe`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4fe7bfeba94627eed14f787c73384aed34be80ff), [`15d616d`](https://github.com/ForgeRock/ping-javascript-sdk/commit/15d616d665ed6daec7c55fdcdcfe7256972a805c)]:
  - @forgerock/sdk-request-middleware@2.1.0
  - @forgerock/storage@2.1.0
  - @forgerock/sdk-logger@2.1.0
  - @forgerock/sdk-oidc@2.1.0
  - @forgerock/sdk-utilities@2.1.0
  - @forgerock/sdk-types@2.1.0

## 2.0.0

### Major Changes

- [#524](https://github.com/ForgeRock/ping-javascript-sdk/pull/524) [`4c17ba5`](https://github.com/ForgeRock/ping-javascript-sdk/commit/4c17ba5ef143cc91c51a0c92e6743086f46fc6e6) Thanks [@ryanbas21](https://github.com/ryanbas21)! - **BREAKING CHANGE**: Journey client methods now return `GenericError` instead of `undefined` for error cases.

  ## What Changed

  The `start`, `next`, `resume`, and `terminate` methods now return a `GenericError` object instead of `undefined` when encountering unknown step types or error conditions. This aligns the journey client with the DaVinci client's error handling patterns.

  ### Return Type Changes

  | Method      | Before                                                                   | After                                                                       |
  | ----------- | ------------------------------------------------------------------------ | --------------------------------------------------------------------------- |
  | `start`     | `JourneyStep \| JourneyLoginSuccess \| JourneyLoginFailure \| undefined` | `JourneyStep \| JourneyLoginSuccess \| JourneyLoginFailure \| GenericError` |
  | `next`      | `JourneyStep \| JourneyLoginSuccess \| JourneyLoginFailure \| undefined` | `JourneyStep \| JourneyLoginSuccess \| JourneyLoginFailure \| GenericError` |
  | `resume`    | `JourneyStep \| JourneyLoginSuccess \| JourneyLoginFailure \| undefined` | `JourneyStep \| JourneyLoginSuccess \| JourneyLoginFailure \| GenericError` |
  | `terminate` | `void`                                                                   | `void \| GenericError`                                                      |

  ## Migration Guide

  Before:

  ```ts
  const step = await client.start();
  if (step) {
    // Use step
  }

  After: const result = await client.start();
  if ('error' in result) {
    // Handle error
    console.error(result.message);
  } else {
    // Use step
  }
  ```

- [#502](https://github.com/ForgeRock/ping-javascript-sdk/pull/502) [`9ad4062`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9ad406268dd568d8d6f6447a07b656e317a9da8d) Thanks [@ryanbas21](https://github.com/ryanbas21)! - releasing version 2 of the ping javascript sdk

- [#525](https://github.com/ForgeRock/ping-javascript-sdk/pull/525) [`9a8ca14`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9a8ca14e1bd4dd6c81d3f7726c888b1d4e0252fb) Thanks [@ryanbas21](https://github.com/ryanbas21)! - BREAKING: Unify journey-client around wellknown-only configuration

  This release simplifies the configuration API by requiring the `wellknown` URL and automatically inferring `baseUrl` and `realmPath`.

  ## Breaking Changes
  - **Removed `baseUrl` from `JourneyServerConfig`**: The `baseUrl` is now always inferred from the wellknown URL. If inference fails (non-AM server), an error is returned.
  - **Removed `hasWellknownConfig` export**: This type guard is no longer needed since all configs use wellknown.

  ## Migration

  **Before:**

  ```typescript
  journey({
    config: {
      serverConfig: { baseUrl: 'https://am.example.com/am/' },
      realmPath: 'alpha',
    },
  });
  ```

  **After:**

  ```typescript
  journey({
    config: {
      serverConfig: {
        wellknown: 'https://am.example.com/am/oauth2/alpha/.well-known/openid-configuration',
      },
      // realmPath is now optional - inferred from wellknown issuer
    },
  });
  ```

  ## Features
  - Automatic `baseUrl` inference from wellknown URL (extracts path before `/oauth2/`)
  - Automatic `realmPath` inference from wellknown issuer
  - Improved error messages for non-AM servers, guiding users to appropriate clients
  - Updated README with comprehensive API documentation

### Minor Changes

- [#527](https://github.com/ForgeRock/ping-javascript-sdk/pull/527) [`bca228e`](https://github.com/ForgeRock/ping-javascript-sdk/commit/bca228e7a9beb1991159c42a03e537c29687b6e6) Thanks [@ancheetah](https://github.com/ancheetah)! - Expose return types for clients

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

### Patch Changes

- [#500](https://github.com/ForgeRock/ping-javascript-sdk/pull/500) [`e99b374`](https://github.com/ForgeRock/ping-javascript-sdk/commit/e99b374aa17ce46dc733d791709ce2db851f305d) Thanks [@ancheetah](https://github.com/ancheetah)! - Add support for KBA `allowUserDefinedQuestions` flag

- [#544](https://github.com/ForgeRock/ping-javascript-sdk/pull/544) [`15b8329`](https://github.com/ForgeRock/ping-javascript-sdk/commit/15b8329f9977e80a49e23e6b38886c9186752cbf) Thanks [@ancheetah](https://github.com/ancheetah)! - Removed duplicate middleware config and added support for typed middleware

- Updated dependencies [[`3c63979`](https://github.com/ForgeRock/ping-javascript-sdk/commit/3c63979f83486e0914b61b6accfd5345e6eff152), [`ad81c13`](https://github.com/ForgeRock/ping-javascript-sdk/commit/ad81c13ab2b863be46a98803e48754b0e2b3746b), [`9ad4062`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9ad406268dd568d8d6f6447a07b656e317a9da8d), [`9a8ca14`](https://github.com/ForgeRock/ping-javascript-sdk/commit/9a8ca14e1bd4dd6c81d3f7726c888b1d4e0252fb), [`5a9ea40`](https://github.com/ForgeRock/ping-javascript-sdk/commit/5a9ea4079af4698f2d7df4bb5e7b40261aece15c)]:
  - @forgerock/sdk-utilities@2.0.0
  - @forgerock/storage@2.0.0
  - @forgerock/sdk-logger@2.0.0
  - @forgerock/sdk-oidc@2.0.0
  - @forgerock/sdk-request-middleware@2.0.0
  - @forgerock/sdk-types@2.0.0

## 1.3.0

### Minor Changes

- [#412](https://github.com/ForgeRock/ping-javascript-sdk/pull/412) [`b0f4368`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b0f4368637a788c5472587f5232678312a7eabfe) Thanks [@ryanbas21](https://github.com/ryanbas21)! - feat: Implement new journey client
  - Implemented a new `journey()` factory function for creating stateful client instances.
  - Integrated Redux Toolkit and RTK Query for robust state management and API interactions.
  - Refactored `resume` logic to correctly persist and retrieve plain `Step` payloads, resolving prototype loss issues during serialization.
  - Improved error handling and type safety within the client.
  - Updated internal callback handling and device profiling integration.

- [#412](https://github.com/ForgeRock/ping-javascript-sdk/pull/412) [`b0f4368`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b0f4368637a788c5472587f5232678312a7eabfe) Thanks [@ryanbas21](https://github.com/ryanbas21)! - feat(journey-client): Add WebAuthn, QR Code, and Recovery Code support
  - Introduces new utility modules (`FRWebAuthn`, `FRQRCode`, `FRRecoveryCodes`) to handle advanced authentication methods within authentication journeys.
  - Adds comprehensive parsing and handling for WebAuthn registration and authentication steps, including a fix for a type error where `TextOutputCallback` was being incorrectly inferred as `TextInputCallback`.
  - Implements support for displaying QR codes (for both OTP and Push) and for displaying and using recovery codes.
  - Includes extensive unit tests for the new callback types and utility modules to ensure correctness.
  - Updates documentation to reflect the new capabilities and architectural changes.

### Patch Changes

- Updated dependencies [[`b0f4368`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b0f4368637a788c5472587f5232678312a7eabfe), [`b0f4368`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b0f4368637a788c5472587f5232678312a7eabfe), [`beb349a`](https://github.com/ForgeRock/ping-javascript-sdk/commit/beb349a9a13e7bb8fbad35bf9bda9e340545cffa), [`6c06e70`](https://github.com/ForgeRock/ping-javascript-sdk/commit/6c06e709a7aa503cda2e4f2b923cace1abcebd3c), [`93595d2`](https://github.com/ForgeRock/ping-javascript-sdk/commit/93595d265234cd149ff76dbac20e3e1031c3ef5f), [`fd14ca9`](https://github.com/ForgeRock/ping-javascript-sdk/commit/fd14ca943d3d08911846a122fc3d7b1ee8716aca), [`b0f4368`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b0f4368637a788c5472587f5232678312a7eabfe), [`b0f4368`](https://github.com/ForgeRock/ping-javascript-sdk/commit/b0f4368637a788c5472587f5232678312a7eabfe)]:
  - @forgerock/storage@1.3.0
  - @forgerock/sdk-utilities@1.3.0
  - @forgerock/sdk-types@1.3.0
  - @forgerock/sdk-logger@1.3.0
  - @forgerock/sdk-request-middleware@1.3.0
