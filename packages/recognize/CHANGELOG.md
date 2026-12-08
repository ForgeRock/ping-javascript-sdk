# @forgerock/recognize

## 2.5.0

### Minor Changes

- [#869](https://github.com/ForgeRock/ping-javascript-sdk/pull/869) [`170041d`](https://github.com/ForgeRock/ping-javascript-sdk/commit/170041d3d4f37a151cff171621f644cd491df6b5) Thanks [@eugeniobet-ping](https://github.com/eugeniobet-ping)! - Add `RecognizeCollector` to davinci-client for `RECOGNIZE` fields, and add a wire-safe `raw` snapshot to `RecognizeError` in the recognize package.

  The collector's `output.config` is normalized to recognize-client field names (`customer`, `operationID`, flattened `authorizationToken`) instead of the DaVinci wire names (`customerName`, `webSDKOptions.operationId`), so applications can pass the config to `recognize()` directly without remapping.

### Patch Changes

- [#876](https://github.com/ForgeRock/ping-javascript-sdk/pull/876) [`e65ca2c`](https://github.com/ForgeRock/ping-javascript-sdk/commit/e65ca2c66fa20d348eb1325a34a3866fc1455acb) Thanks [@eugeniobet-ping](https://github.com/eugeniobet-ping)! - Default `wasmBinaryURL`, `wasmDataURL` and `wasmScriptURL` to the vendored SDK files when not provided, so bundlers like webpack can resolve them instead of failing with unfetchable `file://` paths.

## 2.4.0

No changes in this release.

## 2.3.1

No changes in this release.

## 2.3.0

### Patch Changes

- [#846](https://github.com/ForgeRock/ping-javascript-sdk/pull/846) [`cd664c5`](https://github.com/ForgeRock/ping-javascript-sdk/commit/cd664c536ddb9b28cce9b9b35cee78aa42e6588e) Thanks [@eugeniobet-ping](https://github.com/eugeniobet-ping)! - bump recognize keyless sdk to 3.2.0
