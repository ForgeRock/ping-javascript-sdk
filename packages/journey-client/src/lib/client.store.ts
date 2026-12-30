/*
 * Copyright (c) 2025 - 2026 Ping Identity Corporation. All rights reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 */

import { logger as loggerFn } from '@forgerock/sdk-logger';
import {
  assertValidStore,
  getClientForReducerPath,
  unregisterClient,
  wellknownApi,
} from '@forgerock/sdk-store';
import { callbackType } from '@forgerock/sdk-types';
import {
  createWellknownError,
  getEndpointPath,
  isGenericError,
  isValidWellknownUrl,
} from '@forgerock/sdk-utilities';
import { createStorage } from '@forgerock/storage';
import * as Either from 'effect/Either';

import { createJourneyStore } from './client.store.effects.js';
import { configSlice } from './config.slice.js';
import { journeyApi } from './journey.api.js';
import { createJourneyObject, parseJourneyResponse } from './journey.utils.js';

import type { CustomLogger, LogLevel } from '@forgerock/sdk-logger';
import type { ActionTypes, RequestMiddleware } from '@forgerock/sdk-request-middleware';
import type { SdkStore } from '@forgerock/sdk-store';
import type { GenericError } from '@forgerock/sdk-types';
import type { Step } from '@forgerock/sdk-types';

import type { RedirectCallback } from './callbacks/redirect-callback.js';
import type { JourneyClientConfig } from './config.types.js';
import type { NextOptions, ResumeOptions, StartParam } from './interfaces.js';
import type { JourneyResult } from './journey.utils.js';
import type { JourneyStep } from './step.utils.js';

/** The journey client instance returned by the `journey()` function. */
export interface JourneyClient {
  store: SdkStore;
  subscribe: (listener: () => void) => () => void;
  start: (options?: StartParam) => Promise<JourneyResult>;
  next: (step: JourneyStep, options?: NextOptions) => Promise<JourneyResult>;
  redirect: (step: JourneyStep) => Promise<void>;
  resume: (url: string, options?: ResumeOptions) => Promise<JourneyResult>;
  terminate: (options?: { query?: Record<string, string> }) => Promise<void | GenericError>;
}

/**
 * Creates a journey client for AM authentication tree/journey interactions.
 *
 * Journey-client is designed specifically for ForgeRock Access Management (AM) servers.
 * It uses AM-proprietary endpoints for callback-based authentication trees.
 *
 * @param options - Configuration options for the journey client
 * @param options.config - Configuration options (see {@link JourneyClientConfig}); only `serverConfig.wellknown` is required
 * @param options.requestMiddleware - Optional middleware for request customization
 * @param options.logger - Optional logger configuration
 * @returns A journey client instance
 * @throws When the wellknown URL is invalid, the fetch fails, or the response indicates a non-AM server
 *
 * @example
 * ```typescript
 * try {
 *   const client = await journey({
 *     config: {
 *       serverConfig: {
 *         wellknown: 'https://am.example.com/am/oauth2/alpha/.well-known/openid-configuration',
 *       },
 *     },
 *   });
 *   const step = await client.start({ journey: 'Login' });
 * } catch (error) {
 *   console.error('Failed to initialize:', error.message);
 * }
 * ```
 */
export async function journey<ActionType extends ActionTypes = ActionTypes>({
  config,
  requestMiddleware,
  logger,
  store: sharedStore,
}: {
  config: JourneyClientConfig;
  requestMiddleware?: RequestMiddleware<ActionType>[];
  logger?: {
    level: LogLevel;
    custom?: CustomLogger;
  };
  /**
   * An existing SDK store to attach to, so discovery caching and state are
   * shared with another client. Omit to create a store for this client alone.
   */
  store?: unknown;
}): Promise<JourneyClient | { error: string; type: 'argument_error' }> {
  const log = loggerFn({
    level: logger?.level ?? config.log ?? 'error',
    custom: logger?.custom,
  });

  const ignoredProperties = [
    'callbackFactory',
    'clientId',
    'middleware',
    'oauthThreshold',
    'platformHeader',
    'prefix',
    'redirectUri',
    'scope',
    'tokenStore',
    'tree',
    'type',
  ] as const;

  const providedIgnored: string[] = ignoredProperties.filter((prop) => config[prop] !== undefined);

  if (config.serverConfig?.timeout !== undefined) {
    providedIgnored.push('serverConfig.timeout');
  }

  if (providedIgnored.length > 0) {
    log.warn(
      `The following configuration properties are not used by journey-client and will be ignored: ${providedIgnored.join(', ')}`,
    );
  }

  const storeError = assertValidStore(sharedStore);
  if (storeError) return storeError;

  const validStore = sharedStore as SdkStore | undefined;

  if (validStore) {
    const existing = getClientForReducerPath(validStore, journeyApi.reducerPath);
    if (existing) {
      return {
        error:
          'This store already has a journey client attached. Use a separate store per journey client.',
        type: 'argument_error' as const,
      };
    }
  }

  const handle = createJourneyStore({ requestMiddleware, logger: log, store: validStore });
  const store = handle.store;

  if ('baseUrl' in config.serverConfig) {
    const { baseUrl } = config.serverConfig;

    // Check for `baseUrl` to support non-AIC, Platform Login edge cases
    // Warn of the use of `baseUrl`. This is used only in advanced use cases, and is not recommended for "normal consumer use".
    log.warn(
      'Wellknown configuration is disabled due to the presence of `serverConfig.baseUrl`. It is recommended that you remove `baseUrl` and just use the `wellknown` property.',
    );

    // resolve() treats the base URL as a directory: it drops the last path segment for relative
    // paths. A trailing slash ensures the full context path is preserved (e.g. /am/json/...).
    const normalizedBaseUrl = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;

    store.dispatch(
      configSlice.actions.set({
        type: 'baseUrl',
        baseUrl: normalizedBaseUrl,
        paths: {
          authenticate: getEndpointPath({ endpoint: 'authenticate', realmPath: config.realmPath }),
          sessions: getEndpointPath({ endpoint: 'sessions', realmPath: config.realmPath }),
        },
      }),
    );
  } else {
    const { wellknown } = config.serverConfig;
    // This is the normal use case for using the Wellknown endpoint for proper configuration.
    if (!isValidWellknownUrl(wellknown)) {
      const message = `Invalid wellknown URL: ${wellknown}. URL must use HTTPS (or HTTP for localhost) and end with /.well-known/openid-configuration.`;
      log.error(message);
      throw new Error(message);
    }

    const { data: wellknownResponse, error: fetchError } = await store.dispatch(
      wellknownApi.endpoints.configuration.initiate(wellknown),
    );

    if (fetchError || !wellknownResponse) {
      const error = createWellknownError(fetchError);
      const message = `${error.error}: ${error.message}`;
      log.error(message);
      unregisterClient(handle, journeyApi.reducerPath);
      throw new Error(message);
    }

    store.dispatch(
      configSlice.actions.set({
        type: 'wellknown',
        wellknownResponse: wellknownResponse,
      }),
    );
  }

  const configError = store.getState().journeyConfig.error;

  if (configError) {
    const message = `${configError.error}: ${configError.message}`;
    log.error(message);
    unregisterClient(handle, journeyApi.reducerPath);
    throw new Error(message);
  }

  const stepStorage = createStorage<{ step: Step }>({
    type: 'sessionStorage',
    name: 'journey-step',
  });

  const self: JourneyClient = {
    store: handle as SdkStore,
    subscribe: store.subscribe,

    start: async (options?: StartParam) => {
      const response = await store.dispatch(journeyApi.endpoints.start.initiate(options));
      return Either.match(parseJourneyResponse(response), {
        onLeft: (err): JourneyResult => err,
        onRight: (step): JourneyResult => createJourneyObject(step),
      });
    },

    /**
     * Submits the current Step payload to the authentication API and retrieves the next JourneyStep in the journey.
     */
    next: async (step: JourneyStep, options?: NextOptions) => {
      const response = await store.dispatch(journeyApi.endpoints.next.initiate({ step, options }));
      return Either.match(parseJourneyResponse(response), {
        onLeft: (err): JourneyResult => err,
        onRight: (step): JourneyResult => createJourneyObject(step),
      });
    },

    // TODO: Remove the actual redirect from this method and just return the URL to the caller
    redirect: async (step: JourneyStep) => {
      const cb = step.getCallbackOfType(callbackType.RedirectCallback) as RedirectCallback;
      if (!cb) {
        // TODO: Remove throwing errors from SDK and use Result types instead
        throw new Error('RedirectCallback not found on step');
      }

      const redirectUrl = cb.getRedirectUrl();
      if (!redirectUrl || typeof redirectUrl !== 'string') {
        throw new Error('Redirect URL not found on RedirectCallback');
      }

      const err = await stepStorage.set({ step: step.payload });
      if (isGenericError(err)) {
        log.warn('Failed to persist step before redirect', err);
      }
      window.location.assign(redirectUrl);
    },

    resume: async (url: string, options?: ResumeOptions): Promise<JourneyResult> => {
      const parsedUrl = new URL(url);
      const code = parsedUrl.searchParams.get('code');
      const error = parsedUrl.searchParams.get('error');
      const errorCode = parsedUrl.searchParams.get('errorCode');
      const errorMessage = parsedUrl.searchParams.get('errorMessage');
      const state = parsedUrl.searchParams.get('state');
      const form_post_entry = parsedUrl.searchParams.get('form_post_entry');
      const nonce = parsedUrl.searchParams.get('nonce');
      const RelayState = parsedUrl.searchParams.get('RelayState');
      const responsekey = parsedUrl.searchParams.get('responsekey');
      const scope = parsedUrl.searchParams.get('scope');
      const suspendedId = parsedUrl.searchParams.get('suspendedId');
      const authIndexValue = parsedUrl.searchParams.get('authIndexValue') ?? undefined;

      let previousStep: JourneyStep | undefined;

      function requiresPreviousStep() {
        return (code && state) || form_post_entry || responsekey;
      }

      function isStoredStep(obj: unknown): obj is { step: Step } {
        return (
          typeof obj === 'object' &&
          obj !== null &&
          'step' in obj &&
          typeof (obj as { step: Step }).step === 'object'
        );
      }

      if (requiresPreviousStep()) {
        const stored = await stepStorage.get();

        if (stored) {
          if (isGenericError(stored)) {
            throw new Error(`Error retrieving previous step: ${stored.message || stored.error}`);
          } else if (isStoredStep(stored)) {
            previousStep = createJourneyObject(stored.step) as JourneyStep;
          }
        }
        await stepStorage.remove();

        if (!previousStep) {
          throw new Error(
            'Error: previous step information not found in storage for resume operation.',
          );
        }
      }

      const resumeOptions = {
        ...options,
        query: {
          ...(code && { code }),
          ...(error && { error }),
          ...(errorCode && { errorCode }),
          ...(errorMessage && { errorMessage }),
          ...(form_post_entry && { form_post_entry }),
          ...(nonce && { nonce }),
          ...(RelayState && { RelayState }),
          ...(responsekey && { responsekey }),
          ...(scope && { scope }),
          ...(state && { state }),
          ...(suspendedId && { suspendedId }),

          ...(options && options.query),
        },
        ...((options?.journey ?? authIndexValue) && {
          journey: options?.journey ?? authIndexValue,
        }),
      };

      if (previousStep) {
        return await self.next(previousStep, resumeOptions);
      } else {
        // TODO: We should better handle this type misalignment
        const startOptions = resumeOptions as StartParam;
        return await self.start(startOptions);
      }
    },

    /**
     * Ends the current authentication session by calling the `/sessions` endpoint.
     */
    terminate: async (options?: {
      query?: Record<string, string>;
    }): Promise<void | GenericError> => {
      const { error } = await store.dispatch(journeyApi.endpoints.terminate.initiate(options));
      if (error) {
        return {
          error: 'terminate_failed',
          message:
            'status' in error
              ? `Failed to terminate session: ${error.status}`
              : 'Failed to terminate session',
          type: 'unknown_error',
        };
      }
    },
  };
  return self;
}
