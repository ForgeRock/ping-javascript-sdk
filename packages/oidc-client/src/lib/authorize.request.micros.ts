/*
 * Copyright (c) 2025 - 2026 Ping Identity Corporation. All rights reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 */
import {
  buildAuthorizeParams,
  createAuthorizeUrl,
  generateAndStoreAuthUrlValues,
} from '@forgerock/sdk-oidc';
import { createChallenge } from '@forgerock/sdk-utilities';
import { Effect } from 'effect';

import {
  buildParAuthorizeUrl,
  hasPushRequestUri,
  isFetchBaseQueryError,
  toDispatchError,
} from './authorize.request.utils.js';
import { oidcApi } from './oidc.api.js';

import type { CustomLogger } from '@forgerock/sdk-logger';
import type { GetAuthorizationUrlOptions, WellknownResponse } from '@forgerock/sdk-types';
import type { AuthPromptValue } from '@forgerock/sdk-utilities';
import type { SerializedError } from '@reduxjs/toolkit';
import type { FetchBaseQueryError } from '@reduxjs/toolkit/query';

import type {
  AuthorizationError,
  AuthorizationSuccess,
  OptionalAuthorizeOptions,
} from './authorize.request.types.js';
import type { ClientStore } from './client.types.js';
import type { OidcConfig } from './config.types.js';

// ─── Crypto / sessionStorage side effects ────────────────────────────────────

export const generateAuthValuesµ = (
  config: OidcConfig,
  wellknown: WellknownResponse,
  options?: OptionalAuthorizeOptions,
): Effect.Effect<ReturnType<typeof generateAndStoreAuthUrlValues>, AuthorizationError, never> => {
  return Effect.try({
    try: () =>
      generateAndStoreAuthUrlValues({
        clientId: config.clientId,
        serverConfig: { baseUrl: new URL(wellknown.authorization_endpoint).origin },
        responseType: config.responseType || 'code',
        redirectUri: config.redirectUri,
        scope: config.scope || 'openid',
        ...options,
      }),
    catch: (err): AuthorizationError => ({
      error: 'PAR_PARAM_BUILD_ERROR',
      error_description: err instanceof Error ? err.message : 'Failed to generate auth URL values',
      type: 'auth_error',
    }),
  });
};

export const generatePkceChallengeµ = (
  verifier: string,
): Effect.Effect<string, AuthorizationError, never> => {
  return Effect.tryPromise({
    try: () => createChallenge(verifier),
    catch: (err): AuthorizationError => ({
      error: 'PAR_CHALLENGE_ERROR',
      error_description: err instanceof Error ? err.message : 'Failed to generate PKCE challenge',
      type: 'auth_error',
    }),
  });
};

export const storeAuthOptionsµ = (
  storeOptions: () => void,
): Effect.Effect<void, AuthorizationError, never> => {
  return Effect.try({
    try: () => storeOptions(),
    catch: (err): AuthorizationError => ({
      error: 'PAR_STORAGE_ERROR',
      error_description: err instanceof Error ? err.message : 'Failed to store PAR session options',
      type: 'unknown_error',
    }),
  });
};

// ─── PAR body / URL builders ─────────────────────────────────────────────────

export const buildParBodyµ = (
  config: OidcConfig,
  parBodyOptions: OptionalAuthorizeOptions,
  challenge: string,
  state: string,
  prompt?: AuthPromptValue,
): Effect.Effect<URLSearchParams, AuthorizationError, never> => {
  return Effect.try({
    try: () =>
      buildAuthorizeParams({
        clientId: config.clientId,
        redirectUri: config.redirectUri,
        scope: config.scope || 'openid',
        responseType: config.responseType || 'code',
        ...(config.authorizationDetails !== undefined && {
          authorizationDetails: config.authorizationDetails,
        }),
        ...parBodyOptions,
        challenge,
        state,
        ...(prompt && { prompt }),
      }),
    catch: (err): AuthorizationError => ({
      error: 'PAR_PARAM_BUILD_ERROR',
      error_description: err instanceof Error ? err.message : 'Failed to build PAR parameters',
      type: 'auth_error',
    }),
  });
};

export const createAuthorizeUrlµ = (
  path: string,
  options: GetAuthorizationUrlOptions,
): Effect.Effect<[string, GetAuthorizationUrlOptions], AuthorizationError, never> => {
  return Effect.tryPromise({
    try: async () =>
      [await createAuthorizeUrl(path, { ...options, prompt: 'none' }), options] as [
        string,
        GetAuthorizationUrlOptions,
      ],
    catch: (error): AuthorizationError => ({
      error: 'AuthorizationUrlError',
      error_description:
        error instanceof Error ? error.message : 'Error creating authorization URL',
      type: 'auth_error',
    }),
  });
};

export const validateParResponseµ = (result: {
  error?: FetchBaseQueryError | SerializedError;
  data?: unknown;
}): Effect.Effect<{ request_uri: string; expires_in: number }, AuthorizationError, never> => {
  if (result.error) {
    return Effect.fail(toDispatchError(result.error));
  }
  if (!hasPushRequestUri(result.data)) {
    return Effect.fail({
      error: 'PAR_ERROR',
      error_description: "PAR response missing required 'request_uri' field",
      type: 'network_error',
    } as const);
  }
  const d = result.data as { request_uri: string; expires_in?: number };
  return Effect.succeed({ request_uri: d.request_uri, expires_in: d.expires_in ?? 60 });
};

// ─── PAR POST ────────────────────────────────────────────────────────────────

export const dispatchParRequestµ = (
  store: ClientStore,
  parEndpoint: string,
  body: URLSearchParams,
): Effect.Effect<
  { error?: FetchBaseQueryError | SerializedError; data?: unknown },
  AuthorizationError,
  never
> => {
  return Effect.tryPromise({
    try: () => store.dispatch(oidcApi.endpoints.par.initiate({ endpoint: parEndpoint, body })),
    catch: (error): AuthorizationError => ({
      error: 'PAR_DISPATCH_ERROR',
      error_description: error instanceof Error ? error.message : 'Failed to dispatch PAR request',
      type: 'network_error',
    }),
  });
};

export const buildParSlimUrlµ = (
  authorizationEndpoint: string,
  clientId: string,
  requestUri: string,
  prompt?: AuthPromptValue,
): Effect.Effect<string, AuthorizationError, never> => {
  return Effect.try({
    try: () => buildParAuthorizeUrl({ authorizationEndpoint, clientId, requestUri, prompt }),
    catch: (err): AuthorizationError => ({
      error: 'PAR_URL_BUILD_ERROR',
      error_description: err instanceof Error ? err.message : 'Failed to build PAR authorize URL',
      type: 'unknown_error',
    }),
  });
};

// ─── PAR authorize builders ─────────────────────────────────────────────────────────────────

/**
 * @function createParAuthorizeUrlµ
 * @description Pushed Authorization Request (RFC 9126): POSTs all authorize
 *   parameters to the PAR endpoint, then returns a slim URL containing only
 *   `client_id` and `request_uri` — keeping sensitive params out of the
 *   browser address bar.
 * @param wellknown - The well-known configuration; provides the PAR endpoint
 *   and the authorization endpoint origin used to build the slim URL.
 * @param config - The OIDC client configuration.
 * @param log - CustomLogger; used to warn on short PAR `expires_in` windows.
 * @param store - The RTK client store exposing `oidcApi.endpoints.par`.
 * @param options - Optional request-level overrides; `prompt` is split out
 *   so it appears on the slim URL while the rest of the params go in the
 *   PAR POST body.
 * @returns A `Micro` that resolves to the slim authorize URL string or
 *   fails with a typed `AuthorizationError`.
 */
export function createParAuthorizeUrlµ(
  wellknown: WellknownResponse,
  config: OidcConfig,
  log: CustomLogger,
  store: ClientStore,
  options?: OptionalAuthorizeOptions,
): Effect.Effect<string, AuthorizationError, never> {
  const parEndpoint = wellknown.pushed_authorization_request_endpoint;

  if (!parEndpoint) {
    return Effect.fail({
      error: 'PAR_NOT_CONFIGURED',
      error_description: 'PAR endpoint not found in server configuration',
      type: 'wellknown_error',
    } as const);
  }

  const { prompt, ...parBodyOptions } = options ?? {};

  return Effect.gen(function* () {
    const [authUrlOptions, storeOptions] = yield* generateAuthValuesµ(config, wellknown, options);
    const challenge = yield* generatePkceChallengeµ(authUrlOptions.verifier);
    const body = yield* buildParBodyµ(
      config,
      parBodyOptions,
      challenge,
      authUrlOptions.state,
      prompt,
    );
    const parResult = yield* dispatchParRequestµ(store, parEndpoint, body);
    const { request_uri, expires_in } = yield* validateParResponseµ(parResult);
    if (expires_in < 30) {
      yield* Effect.sync(() =>
        log.warn(
          `PAR request_uri expires in ${expires_in}s — authorize must complete before expiry`,
        ),
      );
    }
    yield* storeAuthOptionsµ(storeOptions);
    return yield* buildParSlimUrlµ(
      wellknown.authorization_endpoint,
      config.clientId,
      request_uri,
      prompt,
    );
  });
}

export const buildAuthorizeErrorµ = (params: {
  res: { error: string; error_description: string };
  wellknown: WellknownResponse;
  options: GetAuthorizationUrlOptions;
  config: OidcConfig;
  store: ClientStore;
  log: CustomLogger;
  useParFlow: boolean;
}): Effect.Effect<never, AuthorizationError, never> => {
  const { res, wellknown, options, config, store, log, useParFlow } = params;
  const { prompt: _prompt, ...interactiveOptions } = options;

  const resolvedFallbackRedirectUrlµ = useParFlow
    ? createParAuthorizeUrlµ(wellknown, config, log, store, interactiveOptions)
    : Effect.tryPromise({
        try: () => createAuthorizeUrl(wellknown.authorization_endpoint, interactiveOptions),
        catch: (error): AuthorizationError => ({
          error: 'AuthorizationUrlError',
          error_description:
            error instanceof Error ? error.message : 'Error creating authorization URL',
          type: 'auth_error',
        }),
      });

  const oauthError = (redirectUrl?: string, fallbackError?: string): AuthorizationError => ({
    error: res.error,
    error_description: fallbackError
      ? `${res.error_description} (Failed to create fallback redirect URL: ${fallbackError})`
      : res.error_description,
    type: 'auth_error',
    ...(redirectUrl && { redirectUrl }),
  });

  return resolvedFallbackRedirectUrlµ.pipe(
    Effect.tapError((fallbackError) =>
      Effect.sync(() =>
        log.error(
          `Failed to create fallback redirect URL [${fallbackError.type}]: ${fallbackError.error}`,
          fallbackError,
        ),
      ),
    ),
    Effect.mapError((fallbackError) => oauthError(undefined, fallbackError.error_description)),
    Effect.flatMap((url) => Effect.fail<AuthorizationError>(oauthError(url))),
  );
};

// ─── Authorize dispatch ───────────────────────────────────────────────────────

export const handleDispatchErrorµ = (params: {
  error: FetchBaseQueryError | SerializedError;
  wellknown: WellknownResponse;
  options: GetAuthorizationUrlOptions;
  config: OidcConfig;
  store: ClientStore;
  log: CustomLogger;
  useParFlow: boolean;
}): Effect.Effect<never, AuthorizationError, never> => {
  const { error, wellknown, options, config, store, log, useParFlow } = params;
  const errorDetails = toDispatchError(error);
  const isConfigError =
    isFetchBaseQueryError(error) &&
    'statusText' in error &&
    error.statusText === 'CONFIGURATION_ERROR';

  return isConfigError
    ? Effect.fail(errorDetails)
    : buildAuthorizeErrorµ({
        res: errorDetails,
        wellknown,
        options,
        config,
        store,
        log,
        useParFlow,
      });
};

export const dispatchAuthorizeFetchµ = (params: {
  store: ClientStore;
  url: string;
  wellknown: WellknownResponse;
  options: GetAuthorizationUrlOptions;
  config: OidcConfig;
  log: CustomLogger;
  useParFlow: boolean;
}): Effect.Effect<AuthorizationSuccess, AuthorizationError, never> => {
  const { store, url, wellknown, options, config, log, useParFlow } = params;
  return Effect.tryPromise({
    try: () => store.dispatch(oidcApi.endpoints.authorizeFetch.initiate({ url })),
    catch: (error): AuthorizationError => ({
      error: 'AUTHORIZE_DISPATCH_ERROR',
      error_description:
        error instanceof Error ? error.message : 'Failed to dispatch authorize request',
      type: 'network_error',
    }),
  }).pipe(
    Effect.flatMap(({ error, data }) => {
      if (error) {
        return handleDispatchErrorµ({ error, wellknown, options, config, store, log, useParFlow });
      }
      if (data?.authorizeResponse) {
        return Effect.succeed(data.authorizeResponse);
      }
      return Effect.fail({
        error: 'Unknown_Error',
        error_description: 'Response schema was not recognized',
        type: 'unknown_error',
      } as const);
    }),
  );
};

export const dispatchAuthorizeIframeµ = (params: {
  store: ClientStore;
  url: string;
  wellknown: WellknownResponse;
  options: GetAuthorizationUrlOptions;
  config: OidcConfig;
  log: CustomLogger;
  useParFlow: boolean;
}): Effect.Effect<AuthorizationSuccess, AuthorizationError, never> => {
  const { store, url, wellknown, options, config, log, useParFlow } = params;
  return Effect.tryPromise({
    try: () => store.dispatch(oidcApi.endpoints.authorizeIframe.initiate({ url })),
    catch: (error): AuthorizationError => ({
      error: 'AUTHORIZE_DISPATCH_ERROR',
      error_description:
        error instanceof Error ? error.message : 'Failed to dispatch authorize request',
      type: 'network_error',
    }),
  }).pipe(
    Effect.flatMap(({ error, data }) => {
      if (error) {
        return handleDispatchErrorµ({ error, wellknown, options, config, store, log, useParFlow });
      }
      const d = data as { code?: unknown; state?: unknown } | undefined;
      if (d !== undefined && typeof d.code === 'string' && typeof d.state === 'string') {
        return Effect.succeed(d as AuthorizationSuccess);
      }
      return Effect.fail({
        error: 'Unknown_Error',
        error_description: 'Response data did not contain expected code and state fields',
        type: 'unknown_error',
      } as const);
    }),
  );
};
