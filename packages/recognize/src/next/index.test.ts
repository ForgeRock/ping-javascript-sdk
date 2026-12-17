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
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it('adds only the browser-only Recognize loader and preserves existing configuration', () => {
    vi.stubEnv('NODE_ENV', 'development');
    const original = {
      assetPrefix: '/custom/',
      distDir: 'build-output',
      turbopack: {
        root: '/workspace',
        rules: { '*.css': { loaders: ['existing-loader'] } },
      },
    };
    const result = withRecognize(original);
    const rules = result.turbopack?.rules as Record<string, unknown>;

    expect(result.assetPrefix).toBe('/custom/');
    expect(result.turbopack?.root).toBe('/workspace');
    expect(rules['*.css']).toEqual({ loaders: ['existing-loader'] });
    expect(rules['**/defs/constants.js']).toEqual({
      condition: 'browser',
      loaders: [
        {
          loader: expect.stringMatching(/[\\/]turbopack-loader\.cjs$/),
          options: { development: true, distDir: 'build-output' },
        },
      ],
      as: '*.js',
    });
    expect(original.turbopack.rules).not.toHaveProperty('**/defs/constants.js');
  });

  it('also works with the default empty configuration', () => {
    expect(Object.keys(withRecognize().turbopack?.rules ?? {})).toEqual(['**/defs/constants.js']);
  });
});
