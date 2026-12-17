/*
 *
 * Copyright (c) 2026 Ping Identity Corporation. All right reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 *
 */

import { fileURLToPath } from 'node:url';

const loader = fileURLToPath(new URL('./turbopack-loader.cjs', import.meta.url));

type RecognizeNextConfig = {
  distDir?: string;
  turbopack?: {
    rules?: Record<string, unknown>;
  };
};

/** Compose Recognize's browser payload handling with a Next.js configuration. */
export function withRecognize<T extends RecognizeNextConfig>(nextConfig: T = {} as T): T {
  const rules = { ...nextConfig.turbopack?.rules };

  rules['**/defs/constants.js'] = {
    condition: 'browser',
    loaders: [
      {
        loader,
        options: {
          development: process.env.NODE_ENV === 'development',
          distDir: nextConfig.distDir ?? '.next',
        },
      },
    ],
    as: '*.js',
  };

  return {
    ...nextConfig,
    turbopack: {
      ...nextConfig.turbopack,
      rules,
    },
  };
}
