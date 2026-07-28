/*
 * Copyright (c) 2025 - 2026 Ping Identity Corporation. All rights reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 */
import { Either, Match } from 'effect';

import type { logger as loggerFn } from '@forgerock/sdk-logger';
import type { ActionTypes, RequestMiddleware } from '@forgerock/sdk-request-middleware';
import type { GenericError } from '@forgerock/sdk-types';

import { combineSlices } from '@reduxjs/toolkit';

import { configSlice } from './config.slice.js';
import { nodeSlice } from './node.slice.js';
import { davinciApi } from './davinci.api.js';
import { createSdkStore, injectClient, wellknownApi } from '@forgerock/sdk-store';
import type { SdkStore, SdkStoreHandle } from '@forgerock/sdk-store';

import type {
  CollectorValueType,
  CollectorValueTypes,
  InternalErrorResponse,
  UpdatableCollectors,
} from './client.types.js';
import type {
  CollectorCategory,
  Collectors,
  ContinueNode,
  ErrorNode,
  StartNode,
  SuccessNode,
} from './node.types.js';

/**
 * The canonical description of the state this client contributes.
 *
 * The runtime store is assembled by `injectClient`, which TypeScript cannot
 * follow across lazy injection. Combining the same slices here lets the state
 * type be *derived* from them rather than hand-written, so it cannot drift from
 * what is actually mounted. Exported so the derived state type resolves for
 * consumers, and so an application can compose the reducer itself if it wants.
 */
export const rootReducer = combineSlices(configSlice, nodeSlice, davinciApi, wellknownApi);

export type RootState = ReturnType<typeof rootReducer>;

export interface RootStateWithNode<
  T extends ErrorNode | ContinueNode | StartNode | SuccessNode,
> extends RootState {
  node: T;
}

/**
 * Creates, or attaches to, the store backing a DaVinci client.
 *
 * Passing `store` attaches to an existing SDK store so that discovery caching
 * and state are shared; omitting it creates one, which is the default.
 */
export function createClientStore<ActionType extends ActionTypes>({
  requestMiddleware,
  logger,
  store,
}: {
  requestMiddleware?: RequestMiddleware<ActionType, unknown>[];
  logger?: ReturnType<typeof loggerFn>;
  store?: SdkStore;
}): SdkStoreHandle<RootState> {
  return injectClient<RootState>(store ?? createSdkStore(), {
    api: davinciApi,
    reducerPath: davinciApi.reducerPath,
    slices: [configSlice, nodeSlice],
    requestMiddleware,
    logger,
  });
}

export type ClientStore = typeof createClientStore;

/** The inner Redux store type — used by effects that need dispatch/getState. */
export type DavinciStore = SdkStoreHandle<RootState>['store'];

export type AppDispatch = DavinciStore['dispatch'];

/**
 * @function createInternalError
 * @description - Creates an InternalErrorResponse object
 * @param message - The error message
 * @param type - The error type
 * @returns - An InternalErrorResponse object
 */
export function createInternalError(
  message: string,
  type: GenericError['type'] = 'internal_error',
): InternalErrorResponse {
  return { error: { message, type }, type: 'internal_error' };
}

/**
 * Type guard: checks if a value is an InternalErrorResponse.
 */
export function isInternalError(value: unknown): value is InternalErrorResponse {
  return (
    typeof value === 'object' &&
    value !== null &&
    'type' in value &&
    (value as Record<string, unknown>)['type'] === 'internal_error'
  );
}

/**
 * Logs a collector update or validation failure and returns a
 * function producing the corresponding `InternalErrorResponse`.
 *
 * @param message - The error message to log and embed in the response
 * @param type - Whether the failure stems from a bad argument or invalid state
 * @param cb - Logging callback invoked with `message` (e.g. `log.error`)
 * @returns A function that, when called, returns the `InternalErrorResponse`
 */
export function handleUpdateValidateError(
  message: string,
  type: 'argument_error' | 'state_error',
  cb: (message: string) => void,
): () => InternalErrorResponse {
  cb(message);
  return function () {
    return {
      error: {
        message: message,
        type: type,
      },
      type: 'internal_error' as const,
    };
  };
}

/**
 * Type guard: checks whether a collector's `category` is one of the given
 * `validCategories`, narrowing it to the matching union member on success.
 *
 * @param collector - The collector to check
 * @param validCategories - The set of categories considered valid
 * @returns `true` if `collector.category` is included in `validCategories`
 */
export function isValidCollectorCategory<C extends CollectorCategory>(
  collector: Collectors,
  validCategories: C[],
): collector is Extract<Collectors, { category: C }> {
  return validCategories.some((validCategory) => collector.category === validCategory);
}

/**
 * Validates a value against the shape a given collector accepts, returning the
 * value narrowed to `CollectorValueType<T>` on success.
 *
 * This is the single source of truth for the collector→value-type correlation:
 * both `update()` (pre-dispatch, to fail fast) and the `node/update` reducer
 * (post-dispatch, to type the assignment) call this same function so the
 * mapping can't drift between the two call sites.
 *
 * @param collector - The collector the value is being validated against
 * @param value - The candidate value to validate
 * @returns `Either.right` with the narrowed value, or `Either.left` with the validation error
 */
export function resolveCollectorUpdateValue<T extends UpdatableCollectors>(
  collector: T,
  value: CollectorValueTypes,
): Either.Either<CollectorValueType<T>, InternalErrorResponse> {
  const ok = (v: CollectorValueTypes) => Either.right(v as CollectorValueType<T>);
  const err = (message: string) => Either.left(createInternalError(message, 'argument_error'));

  if (value === undefined) {
    return err('Value argument cannot be undefined');
  }

  return Match.value<UpdatableCollectors>(collector).pipe(
    Match.when({ type: 'BooleanCollector' }, () =>
      typeof value === 'boolean' ? ok(value) : err('Value argument must be a boolean'),
    ),
    Match.when({ type: 'ValidatedBooleanCollector' }, () =>
      typeof value === 'boolean' ? ok(value) : err('Value argument must be a boolean'),
    ),
    Match.when({ type: 'DeviceAuthenticationCollector' }, (c) => {
      if (typeof value !== 'string') return err('Value argument must be a string');
      const option = c.output.options.find((option) => option.value === value);
      return option ? ok(value) : err('No option found matching value to update');
    }),
    Match.when({ type: 'DeviceRegistrationCollector' }, (c) => {
      if (typeof value !== 'string') return err('Value argument must be a string');
      const option = c.output.options.find((option) => option.value === value);
      return option ? ok(value) : err('No option found matching value to update');
    }),
    Match.when({ type: 'PhoneNumberCollector' }, () => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return err('Value argument must be an object');
      }
      if (!('phoneNumber' in value) || !('countryCode' in value)) {
        return err('Value argument must contain a phoneNumber and countryCode property');
      }
      return ok(value);
    }),
    Match.when({ type: 'PhoneNumberExtensionCollector' }, () => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return err('Value argument must be an object');
      }
      if (!('phoneNumber' in value) || !('countryCode' in value) || !('extension' in value)) {
        return err(
          'Value argument must contain a phoneNumber, countryCode, and extension property',
        );
      }
      return ok(value);
    }),
    Match.when({ type: 'FidoRegistrationCollector' }, () => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return err('Value argument must be an object');
      }
      const isFidoError = 'type' in value && value.type === 'fido_error';
      if (!isFidoError && !('attestationValue' in value)) {
        return err('Value argument must contain an attestationValue property');
      }
      return ok(value);
    }),
    Match.when({ type: 'FidoAuthenticationCollector' }, () => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return err('Value argument must be an object');
      }
      const isFidoError = 'type' in value && value.type === 'fido_error';
      if (!isFidoError && !('assertionValue' in value)) {
        return err('Value argument must contain an assertionValue property');
      }
      return ok(value);
    }),
    Match.when({ type: 'MetadataCollector' }, () => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return err('Value argument must be an object');
      }
      return ok(value);
    }),
    Match.when({ type: 'RecognizeCollector' }, () => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return err('Value argument must be an object');
      }
      return ok(value);
    }),
    Match.when({ category: 'SingleValueCollector' }, () =>
      typeof value === 'string' ? ok(value) : err('Value argument must be a string'),
    ),
    Match.when({ category: 'ValidatedSingleValueCollector' }, () =>
      typeof value === 'string' ? ok(value) : err('Value argument must be a string'),
    ),
    Match.when({ category: 'SingleValueAutoCollector' }, () =>
      typeof value === 'string' ? ok(value) : err('Value argument must be a string'),
    ),
    Match.when({ category: 'MultiValueCollector' }, () =>
      typeof value === 'string' || Array.isArray(value)
        ? ok(value)
        : err('MultiValueCollector does not accept an object'),
    ),
    Match.when({ category: 'ObjectValueCollector' }, () => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return err('Value argument must be an object');
      }
      return ok(value);
    }),
    Match.when({ category: 'ObjectValueAutoCollector' }, () => {
      if (typeof value !== 'object' || value === null || Array.isArray(value)) {
        return err('Value argument must be an object');
      }
      return ok(value);
    }),
    Match.exhaustive,
  );
}
