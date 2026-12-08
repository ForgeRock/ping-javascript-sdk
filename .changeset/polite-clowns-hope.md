---
'@forgerock/oidc-client': patch
---

Hides request params in a `request_uri` when initial PAR authorization fails and a fallback redirect URL is generated in the `AuthorizationError` object.
