/*
 *
 * Copyright (c) 2026 Ping Identity Corporation. All right reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 *
 */

// @vitest-environment node
/// <reference types="vitest/globals" />

import { withRecognize } from './index.js';

describe('withRecognize', () => {
  it('adds only the browser-only Recognize loader and preserves existing configuration', () => {
    const original = {
      assetPrefix: '/custom/',
      turbopack: {
        root: '/workspace',
        rules: { '*.css': { loaders: ['existing-loader'] } },
      },
    };
    const result = withRecognize(original);
    const rules = result.turbopack?.rules as Record<
      string,
      { condition: string; loaders: string[]; as: string }
    >;

    expect(result.assetPrefix).toBe('/custom/');
    expect(result.turbopack?.root).toBe('/workspace');
    expect(rules['*.css']).toEqual({ loaders: ['existing-loader'] });
    expect(rules['**/defs/constants.js']).toEqual({
      condition: 'browser',
      loaders: [expect.stringMatching(/[\\/]turbopack-loader\.cjs$/)],
      as: '*.js',
    });
    expect(original.turbopack.rules['**/defs/constants.js']).toBeUndefined();
  });

  it('also works with the default empty configuration', () => {
    expect(Object.keys(withRecognize().turbopack?.rules ?? {})).toEqual(['**/defs/constants.js']);
  });
});
