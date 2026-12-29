/*
 * Copyright (c) 2025 - 2026 Ping Identity Corporation. All rights reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 */
import { Effect } from 'effect';

import {
  createAuthorizeUrlµ,
  createParAuthorizeUrlµ,
  dispatchAuthorizeFetchµ,
  dispatchAuthorizeIframeµ,
} from './authorize.request.micros.js';
import { buildAuthorizeOptions } from './authorize.request.utils.js';

import type { CustomLogger } from '@forgerock/sdk-logger';
import type { GetAuthorizationUrlOptions, WellknownResponse } from '@forgerock/sdk-types';

import type { AuthorizationError, AuthorizationSuccess } from './authorize.request.types.js';
import type { ClientStore } from './client.types.js';
import type { OidcConfig } from './config.types.js';

// ─── Dispatch routing ─────────────────────────────────────────────────────────

/**
 * Routes the authorize URL to the appropriate transport: a direct fetch for
 * pi.flow (PingOne servers reject iframes via X-Frame-Options: DENY), or an
 * iframe for all other response modes.
 */
function dispatchAuthorizeµ(params: {
  url: string;
  options: GetAuthorizationUrlOptions;
  wellknown: WellknownResponse;
  store: ClientStore;
  log: CustomLogger;
  config: OidcConfig;
  useParFlow: boolean;
}): Effect.Effect<AuthorizationSuccess, AuthorizationError, never> {
  const { url, options, wellknown, store, log, config, useParFlow } = params;
  if (options.responseMode === 'pi.flow') {
    const { responseMode: _, ...redirectOptions } = options;
    return dispatchAuthorizeFetchµ({
      store,
      url,
      wellknown,
      options: redirectOptions,
      config,
      log,
      useParFlow,
    }).pipe(
      Effect.tap(() =>
        Effect.sync(() => log.debug('Received success response from authorize fetch endpoint')),
      ),
    );
  }

  return dispatchAuthorizeIframeµ({ store, url, wellknown, options, config, log, useParFlow }).pipe(
    Effect.tap(() =>
      Effect.sync(() => log.debug('Received success response from authorize iframe endpoint')),
    ),
  );
}

// ─── Standard + PAR authorize ─────────────────────────────────────────────────

/**
 * @function authorizeµ
 * @description Builds an authorization URL and dispatches the authorize
 *   request, transparently using PAR (RFC 9126) when the server mandates it
 *   via `require_pushed_authorization_requests` or when the consumer opts in
 *   with `config.par`. Otherwise builds a full authorize URL and dispatches
 *   via direct fetch (pi.flow) or iframe.
 * @param wellknown - The well-known configuration for the OIDC server,
 *   including `authorization_endpoint` and (optionally) the PAR endpoint.
 * @param config - The OIDC client configuration (clientId, redirectUri,
 *   scope, responseType, and the optional `par` opt-in flag).
 * @param log - The CustomLogger used for debug and error trace.
 * @param store - The RTK client store providing the `oidcApi` endpoints.
 * @param options - Optional request-level overrides for the authorize call.
 * @param useParFlow - Boolean resolved by the caller (e.g. `client.store`)
 *   indicating whether to use the PAR flow. The caller owns the derivation
 *   logic (`config.par ?? require_pushed_authorization_requests === true`);
 *   this function simply routes on the resolved value.
 * @returns An `Effect` that resolves to an `AuthorizationSuccess` containing
 *   the `code` and `state`, or fails with a typed `AuthorizationError`.
 */
export function authorizeµ(params: {
  wellknown: WellknownResponse;
  config: OidcConfig;
  log: CustomLogger;
  store: ClientStore;
  options: GetAuthorizationUrlOptions | undefined;
  useParFlow: boolean;
}): Effect.Effect<AuthorizationSuccess, AuthorizationError, never> {
  const { wellknown, config, log, store, options, useParFlow } = params;
  const parDispatchOptions: GetAuthorizationUrlOptions = {
    clientId: config.clientId,
    redirectUri: config.redirectUri,
    scope: config.scope || 'openid',
    responseType: config.responseType || 'code',
    ...options,
  };

  const parFlow = createParAuthorizeUrlµ(wellknown, config, log, store, options).pipe(
    Effect.tap((url) => Effect.sync(() => log.debug('PAR authorize URL created', url))),
    Effect.tapError((err) =>
      Effect.sync(() => log.error(`PAR authorize failed [${err.type}]: ${err.error}`, err)),
    ),
    Effect.flatMap((url) =>
      dispatchAuthorizeµ({
        url,
        options: parDispatchOptions,
        wellknown,
        store,
        log,
        config,
        useParFlow,
      }).pipe(
        Effect.tapError((err) =>
          Effect.sync(() => log.error('Error dispatching PAR authorize request', err)),
        ),
      ),
    ),
  );

  const [path, opts] = buildAuthorizeOptions(wellknown, config, options);
  const standardFlow = createAuthorizeUrlµ(path, opts).pipe(
    Effect.tap(([url]) => Effect.sync(() => log.debug('Authorize URL created', url))),
    Effect.tapError((err) => Effect.sync(() => log.error('Error creating authorize URL', err))),
    Effect.flatMap(([url, dispatchOpts]) =>
      dispatchAuthorizeµ({ url, options: dispatchOpts, wellknown, store, log, config, useParFlow }),
    ),
    Effect.tapError((err) =>
      Effect.sync(() => log.error('Error dispatching authorize request', err)),
    ),
  );

  return useParFlow ? parFlow : standardFlow;
}
