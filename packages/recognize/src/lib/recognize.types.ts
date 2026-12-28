/*
 *
 * Copyright (c) 2026 Ping Identity Corporation. All right reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 *
 */

import type { LocalizationPack, LocalizationVariables, LoggerLevel, Theme } from '@aracna/core';

import type { RECOGNIZE_ERROR_CODE } from './defs/recognize-error-code.js';
import type {
  KeylessAuthElement,
  KeylessCameraInstruction,
  KeylessComponentsStep,
  KeylessEnrollElement,
  KeylessStepChangeEventDetail,
  KeylessSuccessEventDetail,
  KeylessThemeOptions,
  KeylessVideoFrameQualityEventDetail,
} from './recognize-sdk/index.js';

declare global {
  interface HTMLElementTagNameMap {
    'kl-auth': KeylessAuthElement;
    'kl-enroll': KeylessEnrollElement;
  }
}

/** @public */
export interface CreateRecognizeErrorOptions {
  cause?: unknown;
}

/**
 * Wire-safe snapshot of an `Error` instance. `Error` properties
 * (`message`, `stack`, `cause`) are non-enumerable, so an `Error`
 * serializes to `{}` in `JSON.stringify`. This shape mimics the
 * `Error` interface with enumerable properties so it survives
 * serialization — `cause` is a string, matching `Error.cause` typing.
 */
/** @public */
export interface RecognizeErrorRaw {
  name: string;
  message: string;
  stack?: string;
  cause?: string;
}

/** @public */
export interface RecognizeError {
  error: {
    code: RecognizeErrorCodeValue;
    message: RecognizeErrorCodeKey;
    cause?: string;
    raw?: RecognizeErrorRaw;
  };
}

/** @public */
export type RecognizeErrorCodeKey = keyof typeof RECOGNIZE_ERROR_CODE;

/** @public */
export type RecognizeErrorCodeValue = (typeof RECOGNIZE_ERROR_CODE)[RecognizeErrorCodeKey];

/** @public */
export type RecognizeSessionType = 'auth' | 'enroll';

/**
 * Events
 */
/** */
/** @public */
export type RecognizeWebComponentStepChangeEventDetail = KeylessStepChangeEventDetail;

/** @public */
export type RecognizeWebComponentVideoFrameQualityEventDetail = KeylessVideoFrameQualityEventDetail;

/**
 * Web Components Client
 */
/** */

/** @public */
export interface RecognizeWebComponentClient {
  subscribe: (observer: RecognizeWebComponentObserver) => RecognizeWebComponentUnsubscribe;
  init(options: RecognizeWebComponentInitOptions): Promise<RecognizeError | void>;
  dispose: () => void;
}

/** @public */
export type RecognizeWebComponentCompleteData = KeylessSuccessEventDetail;

/** @public */
export interface RecognizeWebComponentConfiguration {
  /**
   * Where the SDK files are loaded from.
   * - `RecognizeAssets`: the files are fetched from the given URLs and verified against their
   *   integrity hashes before use. This is the primary, recommended mode.
   * - `'bundled'`: the files shipped inside this package are used, with no integrity check.
   *   Updating them requires upgrading the package.
   */
  assets: RecognizeAssets | 'bundled';
  aspectRatio?: number | string;
  authorizationToken?: string;
  cameraAspectRatio?: number | string;
  cameraInstructions?: KeylessCameraInstruction[];
  customer: string;
  datadogEnv?: string;
  datadogToken?: string;
  disableDatadog?: boolean;
  disableLogger?: boolean;
  disablePoweredBy?: boolean;
  disableSteps?: KeylessComponentsStep[];
  enableCameraFlash?: boolean;
  enableCameraInstructions?: boolean;
  enableCameraInstructionsIcons?: boolean;
  enableDatadogPII?: boolean;
  enableWasmPthreads?: boolean;
  lang?: string;
  localizationPacks?: LocalizationPack[];
  localizationVariables?: LocalizationVariables;
  loggerLevel?: LoggerLevel;
  operationID?: string;
  requestRecognitionFrame?: boolean;
  seedEntropy?: boolean;
  serviceURL: string;
  theme?: Theme;
  themeOptions?: KeylessThemeOptions;
  transactionData?: string;
}

/**
 * A remotely hosted SDK file and its Subresource Integrity hash.
 * @public
 */
export interface RecognizeAsset {
  /** Absolute URL of the file, typically on a CDN. */
  url: string;
  /** SRI hash of the file (e.g. `sha384-...`). The file is rejected if it does not match. */
  integrity: string;
}

/**
 * Map of the WASM files the Recognize SDK needs at runtime.
 * @public
 */
export interface RecognizeAssets {
  /** `wasm.wasm` */
  wasmBinary: RecognizeAsset;
  /** `wasm.data` */
  wasmData: RecognizeAsset;
  /** `wasm.js` */
  wasmScript: RecognizeAsset;
}

/** @internal Resolved URLs handed to the web component (blob URLs when loaded from a CDN). */
export interface RecognizeWasmURLs {
  wasmBinaryURL: string;
  wasmDataURL: string;
  wasmScriptURL: string;
}

/** @public */
export type RecognizeWebComponent = KeylessAuthElement | KeylessEnrollElement;

/** @public */
export type RecognizeWebComponentEvent =
  | { type: 'non-cancelable' }
  | { type: 'recognition-start' }
  | { type: 'step-change'; detail: RecognizeWebComponentStepChangeEventDetail }
  | { type: 'video-frame-quality'; detail: RecognizeWebComponentVideoFrameQualityEventDetail };

/** @public */
export type RecognizeWebComponentInitOptions =
  | { mode: 'mount'; container: HTMLElement; type: RecognizeSessionType; username: string }
  | { mode: 'attach'; element: HTMLElement; username: string };

/** @public */
export interface RecognizeWebComponentObserver {
  next: (event: RecognizeWebComponentEvent) => void;
  error?: (error: RecognizeError) => void;
  complete?: (data: RecognizeWebComponentCompleteData) => void;
}

/** @public */
export type RecognizeWebComponentUnsubscribe = () => void;
