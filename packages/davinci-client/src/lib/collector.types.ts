/*
 * Copyright (c) 2025 - 2026 Ping Identity Corporation. All rights reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 */

import type { GenericError } from '@forgerock/sdk-types';

import type {
  FidoAuthenticationOptions,
  FidoRegistrationOptions,
  PasswordPolicy,
} from './davinci.types.js';

/** *********************************************************************
 * SINGLE-VALUE COLLECTORS
 */

/**
 * @interface SingleValueCollector - Represents a request to collect a single value from the user, like email or password.
 */
export type SingleValueCollectorTypes =
  | 'PasswordCollector'
  | 'ValidatedPasswordCollector'
  | 'BooleanCollector'
  | 'ValidatedBooleanCollector'
  | 'SingleValueCollector'
  | 'SingleSelectCollector'
  | 'SingleSelectObjectCollector'
  | 'TextCollector'
  | 'ValidatedTextCollector';

export interface SelectorOption {
  label: string;
  value: string;
}

export interface ValidationRequired {
  type: 'required';
  message: string;
  rule: boolean;
}

export interface ValidationRegex {
  type: 'regex';
  message: string;
  rule: string;
}

export interface ValidationPhoneNumber {
  type: 'validatePhoneNumber';
  message: string;
  rule: boolean;
}

export interface SingleValueCollectorWithValue<T extends SingleValueCollectorTypes, V = string> {
  category: 'SingleValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    value: V;
    type: string;
  };
  output: {
    key: string;
    label: string;
    type: string;
    value: V;
  };
}

export interface ValidatedSingleValueCollectorWithValue<
  T extends SingleValueCollectorTypes,
  V = string,
> {
  category: 'ValidatedSingleValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    type: string;
    validation: (ValidationRequired | ValidationRegex)[];
    value: V;
  };
  output: {
    key: string;
    label: string;
    type: string;
    value: V;
  };
}

export interface SingleSelectCollectorWithValue<T extends SingleValueCollectorTypes> {
  category: 'SingleValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    value: string | number | boolean;
    type: string;
  };
  output: {
    key: string;
    label: string;
    type: string;
    value: string | number | boolean;
    options: SelectorOption[];
  };
}

export interface SingleValueCollectorNoValue<T extends SingleValueCollectorTypes> {
  category: 'SingleValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    value: string | number | boolean;
    type: string;
  };
  output: {
    key: string;
    label: string;
    type: string;
  };
}

export interface SingleSelectCollectorNoValue<T extends SingleValueCollectorTypes> {
  category: 'SingleValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    value: string | number | boolean;
    type: string;
  };
  output: {
    key: string;
    label: string;
    type: string;
    options: SelectorOption[];
  };
}

/**
 * Type to help infer the collector based on the collector type
 * Used specifically in the returnSingleValueCollector wrapper function.
 * When given a type, it can narrow which type it is returning
 *
 * Note: You can see this type in action in the test file or in the collector.utils file.
 */
export type InferSingleValueCollectorType<T extends SingleValueCollectorTypes> =
  T extends 'TextCollector'
    ? TextCollector
    : T extends 'SingleSelectCollector'
      ? SingleSelectCollector
      : T extends 'ValidatedTextCollector'
        ? ValidatedTextCollector
        : T extends 'PasswordCollector'
          ? PasswordCollector
          : T extends 'ValidatedPasswordCollector'
            ? ValidatedPasswordCollector
            : T extends 'BooleanCollector'
              ? BooleanCollector
              : T extends 'ValidatedBooleanCollector'
                ? ValidatedBooleanCollector
                : /**
                     * At this point, we have not passed in a collector type
                     * or we have explicitly passed in 'SingleValueCollector'
                     * So we can return either a SingleValueCollector with value
                     * or without a value.
                     **/
                    | SingleValueCollectorWithValue<'SingleValueCollector'>
                    | SingleValueCollectorNoValue<'SingleValueCollector'>;

/**
 * SINGLE-VALUE COLLECTOR TYPES
 */
export type SingleValueCollector<T extends SingleValueCollectorTypes> =
  | SingleValueCollectorWithValue<T>
  | SingleValueCollectorNoValue<T>;

export interface PasswordCollector {
  category: 'SingleValueCollector';
  error: string | null;
  type: 'PasswordCollector';
  id: string;
  name: string;
  input: {
    key: string;
    value: string | number | boolean;
    type: string;
  };
  output: {
    key: string;
    label: string;
    type: string;
    verify: boolean;
  };
}

export interface ValidatedPasswordCollector {
  category: 'SingleValueCollector';
  error: string | null;
  type: 'ValidatedPasswordCollector';
  id: string;
  name: string;
  input: {
    key: string;
    value: string | number | boolean;
    type: string;
    validation: PasswordPolicy;
  };
  output: {
    key: string;
    label: string;
    type: string;
    verify: boolean;
  };
}

export interface BooleanCollector extends SingleValueCollectorWithValue<
  'BooleanCollector',
  boolean
> {
  output: SingleValueCollectorWithValue<'BooleanCollector', boolean>['output'] & {
    appearance: string;
    richContent?: CollectorRichContent;
  };
}

export interface ValidatedBooleanCollector extends ValidatedSingleValueCollectorWithValue<
  'ValidatedBooleanCollector',
  boolean
> {
  output: ValidatedSingleValueCollectorWithValue<'ValidatedBooleanCollector', boolean>['output'] & {
    appearance: string;
    richContent?: CollectorRichContent;
  };
}

export type TextCollector = SingleValueCollectorWithValue<'TextCollector'>;
export type SingleSelectCollector = SingleSelectCollectorWithValue<'SingleSelectCollector'>;
export type ValidatedTextCollector = ValidatedSingleValueCollectorWithValue<'TextCollector'>;

export type SingleValueCollectors =
  | PasswordCollector
  | ValidatedPasswordCollector
  | SingleSelectCollector
  | TextCollector
  | ValidatedTextCollector
  | BooleanCollector
  | ValidatedBooleanCollector
  | SingleValueCollectorWithValue<'SingleValueCollector'>;

/** *********************************************************************
 * MULTI-VALUE COLLECTORS
 */

/**
 * @interface MultiValueCollector - Represents a request to collect multiple values from the user.
 */
export type MultiValueCollectorTypes = 'MultiSelectCollector' | 'MultiValueCollector';

export interface MultiValueCollectorWithValue<T extends MultiValueCollectorTypes> {
  category: 'MultiValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    value: string[];
    type: string;
    validation: ValidationRequired[] | null;
  };
  output: {
    key: string;
    label: string;
    type: string;
    value: string[];
    options: SelectorOption[];
  };
}

export interface MultiValueCollectorNoValue<T extends MultiValueCollectorTypes> {
  category: 'MultiValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    value: string[];
    type: string;
    validation: ValidationRequired[] | null;
  };
  output: {
    key: string;
    label: string;
    type: string;
    options: SelectorOption[];
  };
}

/**
 * Type to help infer the collector based on the collector type
 * Used specifically in the returnMultiValueCollector wrapper function.
 * When given a type, it can narrow which type it is returning
 *
 * Note: You can see this type in action in the test file or in the collector.utils file.
 */
export type InferMultiValueCollectorType<T extends MultiValueCollectorTypes> =
  T extends 'MultiSelectCollector'
    ? MultiValueCollectorWithValue<'MultiSelectCollector'>
    :
        | MultiValueCollectorWithValue<'MultiValueCollector'>
        | MultiValueCollectorNoValue<'MultiValueCollector'>;

export type MultiValueCollectors =
  | MultiValueCollectorWithValue<'MultiValueCollector'>
  | MultiValueCollectorWithValue<'MultiSelectCollector'>;

export type MultiValueCollector<T extends MultiValueCollectorTypes> =
  | MultiValueCollectorWithValue<T>
  | MultiValueCollectorNoValue<T>;

export type MultiSelectCollector = MultiValueCollectorWithValue<'MultiSelectCollector'>;

/** *********************************************************************
 * OBJECT COLLECTORS
 */

export type ObjectValueCollectorTypes =
  | 'DeviceAuthenticationCollector'
  | 'DeviceRegistrationCollector'
  | 'PhoneNumberCollector'
  | 'PhoneNumberExtensionCollector'
  | 'ObjectOptionsCollector'
  | 'ObjectValueCollector'
  | 'ObjectSelectCollector';

export interface DeviceOptionWithDefault {
  type: string;
  label: string;
  content: string;
  default: boolean;
  value: string;
  key: string;
}

export interface DeviceOptionNoDefault {
  type: string;
  label: string;
  content: string;
  value: string;
  key: string;
}

export interface DeviceValue {
  type: string;
  id: string;
  value: string;
}

export interface PhoneNumberInputValue {
  countryCode: string;
  phoneNumber: string;
}

export interface PhoneNumberOutputValue {
  countryCode?: string;
  phoneNumber?: string;
}

export interface PhoneNumberExtensionInputValue {
  countryCode: string;
  phoneNumber: string;
  extension: string;
}

export interface PhoneNumberExtensionOutputValue {
  countryCode?: string;
  phoneNumber?: string;
  extension?: string;
}

export interface ObjectOptionsCollectorWithStringValue<
  T extends ObjectValueCollectorTypes,
  V = string,
> {
  category: 'ObjectValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    value: V;
    type: string;
    validation: ValidationRequired[] | null;
  };
  output: {
    key: string;
    label: string;
    type: string;
    options: DeviceOptionNoDefault[];
  };
}

export interface ObjectOptionsCollectorWithObjectValue<
  T extends ObjectValueCollectorTypes,
  V = Record<string, string>,
  D = Record<string, string>,
> {
  category: 'ObjectValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    value: V;
    type: string;
    validation: ValidationRequired[] | null;
  };
  output: {
    key: string;
    label: string;
    type: string;
    options: DeviceOptionWithDefault[];
    value?: D | null;
  };
}

export interface ObjectValueCollectorWithObjectValue<
  T extends ObjectValueCollectorTypes,
  IV = Record<string, string>,
  OV = Record<string, string>,
> {
  category: 'ObjectValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    value: IV;
    type: string;
    validation: (ValidationRequired | ValidationPhoneNumber)[] | null;
  };
  output: {
    key: string;
    label: string;
    type: string;
    value?: OV | null;
  };
}

export interface PhoneNumberExtensionCollector {
  category: 'ObjectValueCollector';
  error: string | null;
  type: 'PhoneNumberExtensionCollector';
  id: string;
  name: string;
  input: {
    key: string;
    value: PhoneNumberExtensionInputValue;
    type: string;
    validation: (ValidationRequired | ValidationPhoneNumber)[] | null;
  };
  output: {
    key: string;
    label: string;
    type: string;
    extensionLabel: string;
    value: PhoneNumberExtensionOutputValue;
  };
}

export type InferValueObjectCollectorType<T extends ObjectValueCollectorTypes> =
  T extends 'DeviceAuthenticationCollector'
    ? DeviceAuthenticationCollector
    : T extends 'DeviceRegistrationCollector'
      ? DeviceRegistrationCollector
      : T extends 'PhoneNumberCollector'
        ? PhoneNumberCollector
        : T extends 'PhoneNumberExtensionCollector'
          ? PhoneNumberExtensionCollector
          :
              | ObjectOptionsCollectorWithObjectValue<'ObjectValueCollector'>
              | ObjectOptionsCollectorWithStringValue<'ObjectValueCollector'>;

export type ObjectValueCollectors =
  | DeviceAuthenticationCollector
  | DeviceRegistrationCollector
  | PhoneNumberCollector
  | PhoneNumberExtensionCollector
  | ObjectOptionsCollectorWithObjectValue<'ObjectSelectCollector'>
  | ObjectOptionsCollectorWithStringValue<'ObjectSelectCollector'>;

export type ObjectValueCollector<T extends ObjectValueCollectorTypes> =
  | ObjectOptionsCollectorWithObjectValue<T>
  | ObjectOptionsCollectorWithStringValue<T>
  | ObjectValueCollectorWithObjectValue<T>;

export type DeviceRegistrationCollector = ObjectOptionsCollectorWithStringValue<
  'DeviceRegistrationCollector',
  string
>;
export type DeviceAuthenticationCollector = ObjectOptionsCollectorWithObjectValue<
  'DeviceAuthenticationCollector',
  DeviceValue
>;
export type PhoneNumberCollector = ObjectValueCollectorWithObjectValue<
  'PhoneNumberCollector',
  PhoneNumberInputValue,
  PhoneNumberOutputValue
>;

/** *********************************************************************
 * ACTION COLLECTORS
 */

/**
 * @interface ActionCollector - Represents a user option to perform an action, like submitting a form or choosing another flow.
 */
export type ActionCollectorTypes =
  | 'FlowCollector'
  | 'SubmitCollector'
  | 'IdpCollector'
  | 'ActionCollector';

export interface ActionCollectorNoUrl<T extends ActionCollectorTypes> {
  category: 'ActionCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  output: {
    key: string;
    label: string;
    type: string;
  };
}

export interface ActionCollectorWithUrl<T extends ActionCollectorTypes> {
  category: 'ActionCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  output: {
    key: string;
    label: string;
    type: string;
    url?: string | null;
  };
}

export type ActionCollector<T extends ActionCollectorTypes> =
  | ActionCollectorNoUrl<T>
  | ActionCollectorWithUrl<T>;

export type InferActionCollectorType<T extends ActionCollectorTypes> = T extends 'IdpCollector'
  ? IdpCollector
  : T extends 'SubmitCollector'
    ? SubmitCollector
    : T extends 'FlowCollector'
      ? FlowCollector
      : ActionCollectorWithUrl<'ActionCollector'> | ActionCollectorNoUrl<'ActionCollector'>;

export type ActionCollectors =
  | ActionCollectorWithUrl<'IdpCollector'>
  | ActionCollectorNoUrl<'ActionCollector'>
  | ActionCollectorNoUrl<'FlowCollector'>
  | ActionCollectorNoUrl<'SubmitCollector'>;

export type FlowCollector = ActionCollectorNoUrl<'FlowCollector'>;
export type IdpCollector = ActionCollectorWithUrl<'IdpCollector'>;
export type SubmitCollector = ActionCollectorNoUrl<'SubmitCollector'>;

/** *********************************************************************
 * NO VALUE COLLECTORS
 */

/**
 * @interface NoValueCollector - Represents a collector that collects no value; text only for display.
 */
export type NoValueCollectorTypes =
  | 'ReadOnlyCollector'
  | 'RichTextCollector'
  | 'NoValueCollector'
  | 'QrCodeCollector'
  | 'ImageCollector';

export interface NoValueCollectorBase<T extends NoValueCollectorTypes> {
  category: 'NoValueCollector';
  error: string | null;
  type: T;
  id: string;
  name: string;
  output: {
    key: string;
    label: string;
    type: string;
  };
}

/**
 * @interface RichContentLink - A hyperlink replacement embedded inside a
 * `RichTextCollector` template. The `key` matches the `{{key}}` token in the
 * template; `href` is passed through from DaVinci unmodified — consumers are
 * responsible for sanitizing it before rendering.
 */
export interface RichContentLink {
  key: string;
  type: 'link';
  value: string;
  href: string;
  target?: '_self' | '_blank';
}

/**
 * @interface CollectorRichContent - The normalized rich-content payload exposed on a
 * `RichTextCollector`. `content` holds the raw template (with `{{key}}` tokens), and
 * `replacements` is the array of substitution entries (the API's keyed Record flattened
 * into an array, with the original key carried on each entry).
 */
export interface CollectorRichContent {
  content: string;
  replacements: RichContentLink[];
}

/**
 * @interface QrCodeCollector - Collector for displaying a QR code image. Extends the
 * generic `NoValueCollectorBase` with the image `src` on `output`.
 */
export interface QrCodeCollector extends NoValueCollectorBase<'QrCodeCollector'> {
  output: NoValueCollectorBase<'QrCodeCollector'>['output'] & {
    src: string;
  };
}

/**
 * @interface ImageCollector - Display-only collector for IMAGE fields. Extends the
 * generic `NoValueCollectorBase` with the image URL (`src`), `alt` text, and an optional
 * hyperlink URL (`href`).
 */
export interface ImageCollector extends NoValueCollectorBase<'ImageCollector'> {
  output: NoValueCollectorBase<'ImageCollector'>['output'] & {
    src: string;
    alt: string;
    href?: string;
  };
}

/**
 * @interface ReadOnlyCollector - Display-only collector for plain LABEL fields.
 * Extends `NoValueCollectorBase` with the plain-text `content` from the field.
 */
export interface ReadOnlyCollector extends NoValueCollectorBase<'ReadOnlyCollector'> {
  output: NoValueCollectorBase<'ReadOnlyCollector'>['output'] & {
    content: string;
    title?: string;
  };
}

/**
 * @interface RichTextCollector - Display-only collector for LABEL fields that carry
 * inline link replacements. Extends `NoValueCollectorBase` with the plain-text
 * `content` fallback and a structured `richContent` payload (template +
 * normalized replacements). Use this type — not `ReadOnlyCollector` — when you
 * need to render `{{key}}` tokens as anchor elements.
 */
export interface RichTextCollector extends NoValueCollectorBase<'RichTextCollector'> {
  output: NoValueCollectorBase<'RichTextCollector'>['output'] & {
    content: string;
    richContent: CollectorRichContent;
  };
}

/**
 * Type to help infer the collector based on the collector type
 * Used specifically in the returnNoValueCollector wrapper function.
 * When given a type, it can narrow which type it is returning
 *
 * Note: You can see this type in action in the test file or in the collector.utils file.
 */
export type InferNoValueCollectorType<T extends NoValueCollectorTypes> =
  T extends 'ReadOnlyCollector'
    ? ReadOnlyCollector
    : T extends 'RichTextCollector'
      ? RichTextCollector
      : T extends 'QrCodeCollector'
        ? QrCodeCollector
        : T extends 'ImageCollector'
          ? ImageCollector
          : NoValueCollectorBase<'NoValueCollector'>;

export type NoValueCollectors =
  | NoValueCollectorBase<'NoValueCollector'>
  | ReadOnlyCollector
  | RichTextCollector
  | QrCodeCollector
  | ImageCollector;

export type NoValueCollector<T extends NoValueCollectorTypes> = InferNoValueCollectorType<T>;

/** *********************************************************************
 * UNKNOWN COLLECTOR
 */

export type UnknownCollector = {
  category: 'UnknownCollector';
  error: string | null;
  type: 'UnknownCollector';
  id: string;
  name: string;
  output: {
    key: string;
    label: string;
    type: string;
  };
};

/** *********************************************************************
 * AUTOMATED COLLECTORS
 */

/**
 * @interface AutoCollector - Represents a collector that collects a value programmatically without user intervention.
 */

export interface ProtectOutputValue {
  behavioralDataCollection: boolean;
  universalDeviceIdentification: boolean;
}

export interface AttestationValue extends Omit<
  PublicKeyCredential,
  'rawId' | 'response' | 'getClientExtensionResults' | 'toJSON'
> {
  rawId: string;
  response: {
    // https://developer.mozilla.org/en-US/docs/Web/API/AuthenticatorAttestationResponse
    clientDataJSON: string;
    attestationObject: string;
  };
}
export interface FidoRegistrationInputValue {
  attestationValue?: AttestationValue;
}

export interface FidoRegistrationOutputValue {
  publicKeyCredentialCreationOptions: FidoRegistrationOptions;
  action: 'REGISTER';
  trigger: string;
}

export interface AssertionValue extends Omit<
  PublicKeyCredential,
  'rawId' | 'response' | 'getClientExtensionResults' | 'toJSON'
> {
  rawId: string;
  response: {
    // https://developer.mozilla.org/en-US/docs/Web/API/AuthenticatorAssertionResponse
    clientDataJSON: string;
    authenticatorData: string;
    signature: string;
    userHandle: string | null;
  };
}
export interface FidoAuthenticationInputValue {
  assertionValue?: AssertionValue;
}

export interface FidoAuthenticationOutputValue {
  publicKeyCredentialRequestOptions: FidoAuthenticationOptions;
  action: 'AUTHENTICATE';
  trigger: string;
}

/**
 * A structured error to return to DaVinci if the application fails to respond successfully to a MetadataCollector
 *
 * @property code - Error code
 * @property message - Error description
 */
export interface MetadataError {
  code: string;
  message: string;
}

export type MetadataCollectorInputValue = Record<string, unknown> | MetadataError;

export interface RecognizeError {
  error: {
    code: string | number;
    message: string;
    cause?: string | RecognizeErrorCause | null;
    raw?: {
      name: string;
      message: string;
      stack?: string;
      cause?: string;
    };
  };
}

/**
 * Serializable representation of a Recognize error `cause`. Live `Error`
 * instances are flattened into plain enumerable objects so the value
 * survives `JSON.stringify` and Redux state unchanged.
 */
export interface RecognizeErrorCause {
  name?: string;
  message?: string;
  stack?: string;
  cause?: string | RecognizeErrorCause | null;
  [key: string]: unknown;
}

/** Success value for the RecognizeCollector: the transaction JWT returned by a completed recognition. */
export type RecognizeInputValue = { transactionJWT: string };

export interface RecognizeOutputValue {
  action: 'ENROLL' | 'AUTHENTICATE';
  serviceURL: string;
  customer: string;
  username: string;
  transactionData: string;
  authorizationToken: string;
  operationID: string;
}

export interface PollingOutputValue {
  pollInterval: number;
  pollRetries: number;
  pollChallengeStatus?: boolean;
  challenge?: string;
  retriesRemaining?: number;
}

export type AutoCollectorCategories = 'SingleValueAutoCollector' | 'ObjectValueAutoCollector';
export type SingleValueAutoCollectorTypes =
  | 'SingleValueAutoCollector'
  | 'ProtectCollector'
  | 'PollingCollector';
export type ObjectValueAutoCollectorTypes =
  | 'ObjectValueAutoCollector'
  | 'FidoRegistrationCollector'
  | 'FidoAuthenticationCollector'
  | 'MetadataCollector'
  | 'RecognizeCollector';
export type AutoCollectorTypes = SingleValueAutoCollectorTypes | ObjectValueAutoCollectorTypes;

export interface AutoCollector<
  C extends AutoCollectorCategories,
  T extends AutoCollectorTypes,
  IV = string,
  OV = Record<string, unknown>,
> {
  category: C;
  error: string | null;
  type: T;
  id: string;
  name: string;
  input: {
    key: string;
    value: IV;
    type: string;
    validation?: ValidationRequired[] | null;
  };
  output: {
    key: string;
    type: string;
    config: OV;
  };
}

export type ProtectCollector = AutoCollector<
  'SingleValueAutoCollector',
  'ProtectCollector',
  string,
  ProtectOutputValue
>;
export type FidoRegistrationCollector = AutoCollector<
  'ObjectValueAutoCollector',
  'FidoRegistrationCollector',
  FidoRegistrationInputValue | GenericError,
  FidoRegistrationOutputValue
>;
export type FidoAuthenticationCollector = AutoCollector<
  'ObjectValueAutoCollector',
  'FidoAuthenticationCollector',
  FidoAuthenticationInputValue | GenericError,
  FidoAuthenticationOutputValue
>;
export type MetadataCollector = AutoCollector<
  'ObjectValueAutoCollector',
  'MetadataCollector',
  MetadataCollectorInputValue,
  Record<string, unknown>
>;
export type RecognizeCollector = AutoCollector<
  'ObjectValueAutoCollector',
  'RecognizeCollector',
  RecognizeInputValue | RecognizeError,
  RecognizeOutputValue
>;
export type PollingCollector = AutoCollector<
  'SingleValueAutoCollector',
  'PollingCollector',
  string,
  PollingOutputValue
>;
export type SingleValueAutoCollector = AutoCollector<
  'SingleValueAutoCollector',
  'SingleValueAutoCollector',
  string
>;
export type ObjectValueAutoCollector = AutoCollector<
  'ObjectValueAutoCollector',
  'ObjectValueAutoCollector',
  Record<string, unknown>
>;

export type AutoCollectors =
  | ProtectCollector
  | FidoRegistrationCollector
  | FidoAuthenticationCollector
  | MetadataCollector
  | RecognizeCollector
  | PollingCollector
  | SingleValueAutoCollector
  | ObjectValueAutoCollector;

/**
 * Type to help infer the collector based on the collector type
 * Used specifically in the returnAutoCollector wrapper function.
 * When given a type, it can narrow which type it is returning
 *
 * Note: You can see this type in action in the test file or in the collector.utils file.
 */
export type InferAutoCollectorType<T extends AutoCollectorTypes> = T extends 'ProtectCollector'
  ? ProtectCollector
  : T extends 'PollingCollector'
    ? PollingCollector
    : T extends 'FidoRegistrationCollector'
      ? FidoRegistrationCollector
      : T extends 'FidoAuthenticationCollector'
        ? FidoAuthenticationCollector
        : T extends 'MetadataCollector'
          ? MetadataCollector
          : T extends 'RecognizeCollector'
            ? RecognizeCollector
            : T extends 'ObjectValueAutoCollector'
              ? ObjectValueAutoCollector
              : /**
                 * At this point, we have not passed in a collector type
                 * so we can return a SingleValueAutoCollector
                 **/
                SingleValueAutoCollector;
