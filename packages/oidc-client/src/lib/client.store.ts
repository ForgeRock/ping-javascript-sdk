/*
 * Copyright (c) 2025 - 2026 Ping Identity Corporation. All rights reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 */
import { logger as loggerFn } from '@forgerock/sdk-logger';
import { createAuthorizeUrl } from '@forgerock/sdk-oidc';
import { createStorage } from '@forgerock/storage';
import { Micro } from 'effect';
import { causeIsDie, exitIsFail, exitIsSuccess } from 'effect/Micro';

import { authorizeµ } from './authorize.request.js';
import { createParAuthorizeUrlµ } from './authorize.request.micros.js';
import { buildTokenExchangeµ } from './exchange.request.js';
import { conflictingClientId, createClientStore, createTokenError } from './client.store.utils.js';
import { handleMicroExit } from '@forgerock/sdk-utilities';
import { isExpiryWithinThreshold } from './token.utils.js';
import { logoutµ } from './logout.request.js';
import { oidcApi } from './oidc.api.js';
import { sessionCheckNoneµ, sessionCheckIdTokenµ } from './session.micros.js';
import {
  isSdkStoreHandle,
  INVALID_STORE_MESSAGE,
  wellknownApi,
  wellknownSelector,
} from '@forgerock/sdk-store';

import type { ActionTypes } from '@forgerock/sdk-request-middleware';
import type { GenericError, GetAuthorizationUrlOptions } from '@forgerock/sdk-types';
import type { SdkStore } from '@forgerock/sdk-store';
import type { StorageConfig } from '@forgerock/storage';

import type {
  GetTokensOptions,
  LogoutErrorResult,
  LogoutSuccessResult,
  RevokeErrorResult,
  RevokeSuccessResult,
  UserInfoResponse,
} from './client.types.js';
import type { OauthTokens } from './config.types.js';
import type { AuthorizationError, AuthorizationSuccess } from './authorize.request.types.js';
import type { TokenExchangeErrorResponse } from './exchange.types.js';
import type { SessionCheckOptions, SessionCheckSuccess } from './session.types.js';
import type { ParsedOidcArgs, RawOidcArgs } from './client.store.types.js';

/**
 * @function parseOidcArgs
 * @description Pure, synchronous parser for OIDC factory arguments that implements
 *              the "parse, don't validate" pattern. Returns a narrowed
 *              {@link ParsedOidcArgs} on success, or a {@link GenericError} describing
 *              the first structural failure found.
 *
 *              The PAR check (which requires a network round-trip) is intentionally
 *              excluded — it belongs in `oidc()` after the wellknown fetch.
 * @param raw - The unvalidated arguments to parse.
 * @returns {ParsedOidcArgs<ActionType> | GenericError}
 */
export function parseOidcArgs<ActionType extends ActionTypes = ActionTypes>(
  raw: RawOidcArgs<ActionType>,
): ParsedOidcArgs<ActionType> | GenericError {
  /**
   * Validate before touching the store. RTK's `inject` is irreversible, so
   * mutating a caller-owned store and *then* rejecting the arguments would leave
   * them permanently carrying a slice from a call that never succeeded.
   */
  if (raw.store !== undefined && !isSdkStoreHandle(raw.store)) {
    return {
      error: INVALID_STORE_MESSAGE,
      type: 'argument_error',
    };
  }
  if (!raw.config?.serverConfig?.wellknown) {
    return {
      error: 'Requires a wellknown url initializing this factory.',
      type: 'argument_error',
    };
  }
  if (!raw.config?.clientId) {
    return {
      error: 'Requires a clientId.',
      type: 'argument_error',
    };
  }

  /**
   * `oidcApi.reducerPath` is a fixed string, so a second client on the same
   * store would share one cache slice and clobber the first client's tokens.
   * Re-initialising the same clientId is fine and stays idempotent.
   */
  const validatedStore = raw.store as SdkStore | undefined;
  const conflict = conflictingClientId(validatedStore, raw.config.clientId);
  if (conflict) {
    return {
      error:
        `This store is already in use by an OIDC client with clientId '${conflict}'. ` +
        'Use a separate store per clientId.',
      type: 'argument_error',
    };
  }

  return raw as unknown as ParsedOidcArgs<ActionType>;
}

/**
 * @function oidc
 * @description Factory function to create an OIDC client with methods for authorization, token exchange,
 *              user info retrieval, and logout. It initializes the client with the provided configuration,
 *              request middleware, logger, and storage options.
 * @param raw - configuration object containing the OIDC client configuration, request middleware, logger,
 * @param {OidcConfig} raw.config - OIDC configuration including server details, client ID, redirect URI,
 *              storage options, scope, and response type.
 * @param {RequestMiddleware} raw.requestMiddleware - optional array of request middleware functions to process requests.
 * @param {{ level: LogLevel, custom: CustomLogger }} raw.logger - optional logger configuration with log level and custom logger.
 * @param {Partial<StorageConfig>} raw.storage - optional storage configuration for persisting OIDC tokens.
 * @param {unknown} raw.store - optional existing SDK store to share across clients; validated at runtime via `isSdkStoreHandle`.
 * @returns {ReturnType<typeof oidc>} - Returns an object with methods for authorization, token exchange, user info retrieval, and logout.
 */
export async function oidc<ActionType extends ActionTypes = ActionTypes>(
  raw: RawOidcArgs<ActionType>,
) {
  const parsed = parseOidcArgs(raw);
  if ('type' in parsed) return parsed;

  const { config, requestMiddleware, logger, storage, store: sharedStore } = parsed;

  const log = loggerFn({
    level: logger?.level ?? config.log ?? 'error',
    custom: logger?.custom,
  });
  const oauthThreshold = config.oauthThreshold || 30 * 1000; // Default to 30 seconds

  const storageClient = createStorage<OauthTokens>({
    type: storage?.type || 'localStorage',
    name: storage?.name || config.clientId,
    prefix: storage?.prefix || 'pic',
    ...storage,
  } as StorageConfig);
  const handle = createClientStore({
    requestMiddleware,
    logger: log,
    store: sharedStore,
    clientId: config.clientId,
  });
  const { store } = handle;

  const wellknownUrl = config.serverConfig.wellknown;
  const { data, error } = await store.dispatch(
    wellknownApi.endpoints.configuration.initiate(wellknownUrl),
  );

  if (error || !data) {
    log.error(`Error fetching wellknown config. Please check the URL: ${wellknownUrl}`);
    return {
      error: `Failed to fetch well-known configuration from: ${wellknownUrl}`,
      type: 'wellknown_error',
    };
  }

  if (data?.require_pushed_authorization_requests && config.par === false) {
    return {
      error:
        'The authorization server requires Pushed Authorization Requests (PAR). Set config.par to true or omit it.',
      type: 'argument_error',
    };
  }

  const useParFlow = config.par ?? data?.require_pushed_authorization_requests === true;

  return {
    /** Pass to another SDK client's `store` option to share this store. */
    store: handle as SdkStore,
    // Pass store methods to the client
    subscribe: store.subscribe,

    /**
     * An object containing methods for the creation, and background use, of the authorization URL
     */
    authorize: {
      /**
       * @method url
       * @description Creates an authorization URL with the provided options or defaults from the configuration.
       * @param {GetAuthorizationUrlOptions} options - Optional parameters to customize the authorization URL.
       * @returns {Promise<string | GenericError>} - Returns a promise that resolves to the authorization URL or an error.
       */
      url: async (options?: GetAuthorizationUrlOptions): Promise<string | GenericError> => {
        const state = store.getState();
        const wellknown = wellknownSelector(wellknownUrl, state);

        if (!wellknown?.authorization_endpoint) {
          return {
            error: 'Authorization endpoint not found in wellknown configuration',
            type: 'wellknown_error',
          };
        }

        if (useParFlow) {
          const result = await Micro.runPromiseExit(
            createParAuthorizeUrlµ(wellknown, config, log, store, options).pipe(
              Micro.tapError((err) =>
                Micro.sync(() =>
                  log.error(`PAR authorize.url() failed [${err.type}]: ${err.error}`, err),
                ),
              ),
            ),
          );

          if (exitIsSuccess(result)) {
            return result.value;
          } else if (exitIsFail(result)) {
            const authErr = result.cause.error;
            return {
              error: authErr.error,
              message: authErr.error_description,
              type: authErr.type,
            };
          } else {
            const defect = causeIsDie(result.cause) ? result.cause.defect : undefined;
            return {
              error: 'PAR authorization failure',
              message:
                defect instanceof Error ? defect.message : String(defect ?? 'Unknown defect'),
              type: 'auth_error',
            };
          }
        }

        const optionsWithDefaults = {
          clientId: config.clientId,
          redirectUri: config.redirectUri,
          scope: config.scope || 'openid',
          responseType: config.responseType || 'code',
          ...(config.authorizationDetails !== undefined && {
            authorizationDetails: config.authorizationDetails,
          }),
          ...(config.loginHint !== undefined && { loginHint: config.loginHint }),
          ...(config.nonce !== undefined && { nonce: config.nonce }),
          ...(config.display !== undefined && { display: config.display }),
          ...(config.prompt !== undefined && { prompt: config.prompt }),
          ...(config.uiLocales !== undefined && { uiLocales: config.uiLocales }),
          ...(config.acrValues !== undefined && { acrValues: config.acrValues }),
          ...(config.query !== undefined && { query: config.query }),
          ...options,
        };

        return createAuthorizeUrl(wellknown.authorization_endpoint, optionsWithDefaults);
      },

      /**
       * @function background - Initiates the authorization process in the background, returning code and state or an error.
       * @param {GetAuthorizationUrlOptions} options - Optional parameters to customize the authorization URL.
       * @returns {Promise<AuthorizeErrorResponse | AuthorizeSuccessResponse>} - Returns a promise that resolves to code and state or an error response.
       */
      background: async (
        options?: GetAuthorizationUrlOptions,
      ): Promise<AuthorizationSuccess | AuthorizationError> => {
        const state = store.getState();
        const wellknown = wellknownSelector(wellknownUrl, state);

        if (!wellknown?.authorization_endpoint) {
          return {
            error: 'Wellknown missing authorization endpoint',
            error_description: 'Authorization endpoint not found in wellknown configuration',
            type: 'wellknown_error',
          };
        }

        const result = await Micro.runPromiseExit(
          authorizeµ({
            wellknown,
            config,
            log,
            store,
            options: {
              ...(config.authorizationDetails !== undefined && {
                authorizationDetails: config.authorizationDetails,
              }),
              ...(options ?? ({} as GetAuthorizationUrlOptions)),
              prompt: 'none' as const,
            },
            useParFlow,
          }),
        );

        if (exitIsSuccess(result)) {
          return result.value;
        } else if (exitIsFail(result)) {
          return result.cause.error;
        } else {
          const defect = causeIsDie(result.cause) ? result.cause.defect : undefined;
          return {
            error: 'Authorization failure',
            error_description:
              defect instanceof Error ? defect.message : String(defect ?? 'Unknown defect'),
            type: 'auth_error',
          };
        }
      },
    },
    /**
     * An object containing methods for token management
     */
    token: {
      /**
       * @method exchange
       * @description Exchanges an authorization code for tokens using the token endpoint from the wellknown
       *              configuration and stores them in the configured storage.
       * @param {string} code - The authorization code received from the authorization server.
       * @param {string} state - The state parameter from the authorization URL creation.
       * @param {Partial<StorageConfig>} options - Optional storage configuration for persisting tokens.
       * @returns {Promise<OauthTokens | GenericError | TokenExchangeErrorResponse>}
       */
      exchange: async (
        code: string,
        state: string,
        options?: Partial<StorageConfig>,
      ): Promise<OauthTokens | TokenExchangeErrorResponse | GenericError> => {
        const storeState = store.getState();
        const wellknown = wellknownSelector(wellknownUrl, storeState);

        if (!wellknown?.token_endpoint) {
          return {
            error: 'Wellknown missing token endpoint',
            type: 'wellknown_error',
          };
        }

        const getTokensµ = buildTokenExchangeµ({
          code,
          config,
          state,
          log,
          endpoint: wellknown.token_endpoint,
          store,
          options,
        }).pipe(
          Micro.tap(async (tokens) => {
            await storageClient.set(tokens);
          }),
        );

        const result = await Micro.runPromiseExit(getTokensµ);
        return handleMicroExit(result, 'Token Exchange failure', 'exchange_error');
      },

      /**
       * @method get
       * @description Retrieves the current OAuth tokens from storage, or auto-renew if backgroundRenew is true.
       * @param {GetTokensOptions} param - An object containing options for the token retrieval.
       * @returns {Promise<OauthTokens | TokenExchangeErrorResponse | AuthorizationError | GenericError>}
       */
      get: async (
        options?: GetTokensOptions,
      ): Promise<OauthTokens | TokenExchangeErrorResponse | AuthorizationError | GenericError> => {
        const { authorizeOptions, forceRenew, backgroundRenew, storageOptions } = options || {};
        const state = store.getState();
        const wellknown = wellknownSelector(wellknownUrl, state);

        if (!wellknown?.authorization_endpoint) {
          return {
            error: 'Wellknown missing authorization endpoint',
            type: 'wellknown_error',
          };
        }

        const tokens = await storageClient.get();

        // If there's an error, return early as there is an unknown issue from getting tokens
        if (tokens && 'error' in tokens) {
          return {
            error: 'Error occurred while retrieving tokens',
            message: 'Please log the user out completely and try again',
            type: 'state_error',
          };
        }

        // If forceRenew is false, we have tokens, and they are NOT expired, return them
        if (
          !forceRenew &&
          tokens &&
          !isExpiryWithinThreshold(oauthThreshold, tokens.expiryTimestamp)
        ) {
          return tokens;
        }

        // If backgroundRenew and forceRenew is false return token, regardless of expiration, or the "no tokens found" error
        if (!backgroundRenew && !forceRenew) {
          return (
            tokens || {
              error: 'No tokens found',
              type: 'state_error',
            }
          );
        }

        // If we're here, backgroundRenew is true and we have no tokens, expired tokens or forceRenew is true
        const attemptAuthorizeGetTokensµ = authorizeµ({
          wellknown,
          config,
          log,
          store,
          options: {
            ...(config.authorizationDetails !== undefined && {
              authorizationDetails: config.authorizationDetails,
            }),
            ...(authorizeOptions ?? ({} as GetAuthorizationUrlOptions)),
            prompt: 'none' as const,
          },
          useParFlow,
        }).pipe(
          Micro.flatMap((response): Micro.Micro<OauthTokens, TokenExchangeErrorResponse, never> => {
            return buildTokenExchangeµ({
              code: response.code,
              config,
              log,
              state: response.state,
              endpoint: wellknown.token_endpoint,
              store,
              options: storageOptions,
            });
          }),
          Micro.tap(async (newTokens) => {
            if (tokens && 'accessToken' in tokens) {
              await store.dispatch(
                oidcApi.endpoints.revoke.initiate({
                  accessToken: tokens.accessToken,
                  clientId: config.clientId,
                  endpoint: wellknown.revocation_endpoint,
                }),
              );
              await storageClient.remove();
            }
            await storageClient.set(newTokens);
          }),
        );

        const result = await Micro.runPromiseExit(attemptAuthorizeGetTokensµ);

        if (exitIsSuccess(result)) {
          return result.value;
        } else if (exitIsFail(result)) {
          return result.cause.error;
        } else {
          const defect = causeIsDie(result.cause) ? result.cause.defect : undefined;
          return {
            error: 'Background token renewal failed',
            error_description:
              defect instanceof Error ? defect.message : String(defect ?? 'Unknown defect'),
            type: 'auth_error',
          };
        }
      },
      /**
       * @method revoke
       * @description Revokes an access token using the revocation endpoint from the wellknown configuration.
       *              It requires an access token stored in the configured storage.
       * @returns {Promise<GenericError | RevokeSuccessResult | RevokeErrorResult>} - Returns a promise that resolves to the revoke response or an error response.
       */
      revoke: async (): Promise<GenericError | RevokeSuccessResult | RevokeErrorResult> => {
        const state = store.getState();
        const wellknown = wellknownSelector(wellknownUrl, state);

        if (!wellknown?.revocation_endpoint) {
          return {
            error: 'Wellknown missing revocation endpoint',
            type: 'wellknown_error',
          };
        }

        const tokens = await storageClient.get();

        if (!tokens || !('accessToken' in tokens)) {
          return {
            error: 'No access token found',
            type: 'state_error',
          };
        }

        const revokeµ = Micro.promise(() =>
          store.dispatch(
            oidcApi.endpoints.revoke.initiate({
              accessToken: tokens.accessToken,
              clientId: config.clientId,
              endpoint: wellknown.revocation_endpoint,
            }),
          ),
        ).pipe(
          Micro.map(({ error }) => {
            if (error) {
              let message = 'An error occurred while revoking the token';
              let status: number | string = 'unknown';
              if ('message' in error && error.message) {
                message = error.message;
              }
              if ('status' in error) {
                status = error.status;
              }
              return {
                error: 'Token revocation failure',
                message,
                type: 'auth_error',
                status,
              } as GenericError;
            }

            return null;
          }),
          // Delete local token and return combined results
          Micro.flatMap((revokeResponse) =>
            Micro.promise(() => storageClient.remove()).pipe(
              Micro.flatMap((deleteResponse) => {
                const isInnerRequestError =
                  (revokeResponse && 'error' in revokeResponse) ||
                  (deleteResponse && 'error' in deleteResponse);

                if (isInnerRequestError) {
                  const result: RevokeErrorResult = {
                    error: 'Inner request error',
                    revokeResponse,
                    deleteResponse,
                  };
                  return Micro.fail(result);
                } else {
                  const result: RevokeSuccessResult = {
                    revokeResponse: null,
                    deleteResponse: null,
                  };
                  return Micro.succeed(result);
                }
              }),
            ),
          ),
        );

        const result = await Micro.runPromiseExit(revokeµ);
        return handleMicroExit(result, 'Token revocation failure', 'auth_error');
      },
    },

    /**
     * An object containing methods for user info retrieval and logout
     */
    user: {
      /**
       * @method info
       * @description Retrieves user information using the userinfo endpoint from the wellknown configuration.
       *              It requires an access token stored in the configured storage.
       * @returns {Promise<GenericError | UserInfoResponse>} - Returns a promise that resolves to user information or an error response.
       */
      info: async (): Promise<GenericError | UserInfoResponse> => {
        const state = store.getState();
        const wellknown = wellknownSelector(wellknownUrl, state);

        if (!wellknown?.userinfo_endpoint) {
          return {
            error: 'Wellknown missing userinfo endpoint',
            type: 'wellknown_error',
          };
        }

        const tokens = await storageClient.get();

        if (!tokens || !('accessToken' in tokens)) {
          return {
            error: 'No access token found',
            type: 'auth_error',
          };
        }

        const info = Micro.promise(() =>
          store.dispatch(
            oidcApi.endpoints.userInfo.initiate({
              accessToken: tokens.accessToken,
              endpoint: wellknown.userinfo_endpoint,
            }),
          ),
        ).pipe(
          Micro.flatMap(({ data, error }) => {
            if (error) {
              let message = 'An error occurred while fetching user info';
              let status: number | string = 'unknown';
              if ('message' in error && error.message) {
                message = error.message;
              }
              if ('status' in error) {
                status = error.status;
              }
              return Micro.fail({
                error: 'User Info retrieval failure',
                message,
                type: 'auth_error',
                status,
              } as const);
            }
            return Micro.succeed(data);
          }),
        );

        const result = await Micro.runPromiseExit(info);
        return handleMicroExit(result, 'User Info retrieval failure', 'auth_error');
      },

      /**
       * @method logout
       * @description Logs out the user by revoking tokens and clearing the storage.
       *              It uses the end session endpoint from the wellknown configuration.
       * @returns {Promise<GenericError | LogoutSuccessResult | LogoutErrorResult>} - Returns a promise that resolves to the logout response or an error.
       */
      logout: async (): Promise<GenericError | LogoutSuccessResult | LogoutErrorResult> => {
        const state = store.getState();
        const wellknown = wellknownSelector(wellknownUrl, state);

        if (!wellknown?.end_session_endpoint) {
          return {
            error: 'Wellknown missing end session endpoint',
            type: 'wellknown_error',
          };
        }

        if (!wellknown?.revocation_endpoint) {
          return {
            error: 'Wellknown missing revocation endpoint',
            type: 'wellknown_error',
          };
        }

        const tokens = await storageClient.get();

        if (!tokens) {
          return createTokenError('no_tokens');
        }

        if (!('accessToken' in tokens)) {
          return createTokenError('no_access_token');
        }

        if (!('idToken' in tokens)) {
          return createTokenError('no_id_token');
        }

        const result = await Micro.runPromiseExit(
          logoutµ({ tokens, config, wellknown, store, storageClient }),
        );
        return handleMicroExit(result, 'Logout_Failure', 'auth_error');
      },

      /**
       * @method session
       * @description Checks whether the user has an active session at the authorization server
       *              using a hidden iframe with prompt=none. Supports response_type=none (default)
       *              and response_type=id_token.
       * @param {SessionCheckOptions} options - Optional parameters for the session check.
       * @returns {Promise<SessionCheckSuccess | GenericError>} - Never throws; returns a typed result.
       */
      session: async (
        options?: SessionCheckOptions,
      ): Promise<SessionCheckSuccess | GenericError> => {
        const state = store.getState();
        const wellknown = wellknownSelector(wellknownUrl, state);

        if (!wellknown?.authorization_endpoint) {
          return {
            error: 'Wellknown missing authorization endpoint',
            message: 'Authorization endpoint not found in wellknown configuration',
            type: 'wellknown_error',
          };
        }

        const micro =
          options?.responseType === 'id_token'
            ? sessionCheckIdTokenµ(wellknown, config, store, storageClient, log, options)
            : sessionCheckNoneµ(wellknown, config, store, storageClient, log, options);

        const result = await Micro.runPromiseExit(micro);
        return handleMicroExit(result, 'Session check failure', 'unknown_error');
      },
    },
  };
}
