/*
 *
 * Copyright (c) 2026 Ping Identity Corporation. All right reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 *
 */

import { getRecognizeErrorCodeKey } from './get-recognize-error-code-key.js';

import type {
  CreateRecognizeErrorOptions,
  RecognizeError,
  RecognizeErrorCause,
  RecognizeErrorCodeValue,
  RecognizeErrorRaw,
} from '../recognize.types.js';

/**
 * Converts a `cause` of any shape into a wire-safe snapshot. Live `Error`
 * instances are flattened into an enumerable object that mimics the `Error`
 * interface — non-enumerable properties like `message`, `stack`, and `cause`
 * would otherwise serialize to `{}` in `JSON.stringify`, silently dropping
 * the diagnostic detail. Values that are already JSON-safe (strings, plain
 * objects) are stringified into the `cause` field to keep `raw` uniform.
 * @param {unknown} cause - The raw cause carried by the triggering error
 * @returns {RecognizeErrorRaw} The wire-safe error snapshot
 */
function toRecognizeErrorRaw(cause: unknown): RecognizeErrorRaw {
  if (cause instanceof Error) {
    return {
      name: cause.name,
      message: cause.message,
      stack: cause.stack,
      cause:
        cause.cause !== undefined
          ? typeof cause.cause === 'string'
            ? cause.cause
            : JSON.stringify(cause.cause)
          : undefined,
    };
  }

  return {
    name: 'UnknownError',
    message: typeof cause === 'string' ? cause : 'Unknown error',
    cause: cause === undefined ? undefined : JSON.stringify(cause),
  };
}

/**
 * Flattens a `cause` of any shape into a serializable value. Live `Error`
 * instances become plain enumerable objects; other objects are passed
 * through a JSON round-trip to drop non-serializable members. The result
 * must survive `JSON.stringify` and Redux state unchanged — the
 * `RecognizeError` is stored in the DaVinci client's node state and sent
 * in form submissions.
 * @param {unknown} cause - The raw cause carried by the triggering error
 * @returns {unknown} A serializable representation of the cause
 */
function toSerializableCause(cause: unknown): RecognizeError['error']['cause'] {
  if (cause instanceof Error) {
    return {
      name: cause.name,
      message: cause.message,
      ...(cause.stack && { stack: cause.stack }),
      ...(cause.cause !== undefined && { cause: toSerializableCause(cause.cause) }),
    };
  }

  if (typeof cause === 'object' && cause !== null) {
    try {
      return JSON.parse(JSON.stringify(cause)) as RecognizeErrorCause;
    } catch {
      return String(cause);
    }
  }

  if (typeof cause === 'string' || typeof cause === 'number' || typeof cause === 'boolean') {
    return cause;
  }

  return null;
}

/** @public */
export function createRecognizeError(
  code: RecognizeErrorCodeValue,
  options?: CreateRecognizeErrorOptions,
): RecognizeError {
  const raw = options?.cause !== undefined ? toRecognizeErrorRaw(options.cause) : undefined;

  return {
    error: {
      cause: options?.cause !== undefined ? toSerializableCause(options.cause) : undefined,
      code,
      message: getRecognizeErrorCodeKey(code),
      ...(raw && { raw }),
    },
  };
}
