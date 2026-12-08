---
'@forgerock/davinci-client': minor
'@forgerock/recognize': minor
---

Add `RecognizeCollector` to davinci-client for `RECOGNIZE` fields, and add a wire-safe `raw` snapshot to `RecognizeError` in the recognize package.

The collector's `output.config` is normalized to recognize-client field names (`customer`, `operationID`, flattened `authorizationToken`) instead of the DaVinci wire names (`customerName`, `webSDKOptions.operationId`), so applications can pass the config to `recognize()` directly without remapping.
