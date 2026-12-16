/*
 *
 * Copyright (c) 2026 Ping Identity Corporation. All right reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 *
 */

import { readFileSync } from 'node:fs';
import { dirname, join, posix, resolve } from 'node:path';

import type { Plugin } from 'vite';

const PACKAGE_NAME = '@forgerock/recognize';
const DEFAULTS_MODULE = '/src/lib/defs/constants.js';
const LOADER_MODULE = '/src/lib/recognize-sdk/wasm.js';
const PAYLOADS = ['wasm.wasm', 'wasm.data'] as const;

/** The SDK's default URL declarations and the vendored file each one points at. */
const DEFAULTS = [
  ['DEFAULT_WASM_BINARY_URL', 'wasm.wasm'],
  ['DEFAULT_WASM_DATA_URL', 'wasm.data'],
  ['DEFAULT_WASM_SCRIPT_URL', 'wasm.js'],
] as const;

const declaration = (name: string, file: string): string =>
  `export const ${name} = new URL('../recognize-sdk/${file}', import.meta.url).href;`;

/**
 * Prove a module belongs to `@forgerock/recognize` from its package.json instead of
 * trusting a path suffix. The package root is 3 levels up in a source layout and 4 in
 * the published `dist/src` layout; the nearest manifest decides.
 */
function isRecognizeModule(normalizedId: string, suffix: string): boolean {
  if (!normalizedId.endsWith(suffix)) return false;

  for (const levels of [3, 4]) {
    const root = resolve(dirname(normalizedId), ...Array<string>(levels).fill('..'));
    try {
      const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
        name?: unknown;
      };
      return manifest.name === PACKAGE_NAME;
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') return false;
    }
  }
  return false;
}

/**
 * Makes Recognize's WebAssembly files work in Vite builds.
 *
 * Vite's library mode inlines the SDK's default asset URLs as `data:` URIs, and the
 * Emscripten loader looks for `wasm.wasm` and `wasm.data` next to itself. In a build
 * this plugin points the three default URLs at the loader chunk Rollup already emits,
 * and places one byte-identical copy of each payload beside that chunk. The loader and
 * the vendored SDK files are never modified.
 *
 * In development it only keeps `@forgerock/recognize` out of dependency pre-bundling,
 * which would otherwise move the loader away from its payloads.
 */
export function recognizeVite(): Plugin {
  let isBuild = false;

  return {
    name: '@forgerock/recognize:vite',

    config(_config, { command }) {
      isBuild = command === 'build';
      return isBuild ? undefined : { optimizeDeps: { exclude: [PACKAGE_NAME] } };
    },

    transform(code, id) {
      const normalizedId = id.replace(/\\/g, '/');
      if (!isBuild || !isRecognizeModule(normalizedId, DEFAULTS_MODULE)) return null;

      const present = DEFAULTS.filter(([name, file]) => code.includes(declaration(name, file)));
      if (present.length === 0) return null;

      // Referencing the loader by chunk means the default URLs and the SDK's own
      // dynamic import share a single emitted file, so nothing is duplicated.
      const loader = this.emitFile({
        type: 'chunk',
        id: join(dirname(normalizedId), '../recognize-sdk/wasm.js'),
      });
      const loaderUrl = `new URL(import.meta.ROLLUP_FILE_URL_${loader}, import.meta.url)`;

      let transformed = code;
      for (const [name, file] of present) {
        const url = file === 'wasm.js' ? loaderUrl : `new URL('${file}', ${loaderUrl})`;
        transformed = transformed.replace(
          declaration(name, file),
          `export const ${name} = ${url}.href;`,
        );
      }
      return { code: transformed, map: null };
    },

    generateBundle(_options, bundle) {
      const done = new Set<string>();

      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk') continue;

        const loaderModule = output.moduleIds.find((id) =>
          isRecognizeModule(id.replace(/\\/g, '/'), LOADER_MODULE),
        );
        if (!loaderModule) continue;

        // Recognize's loader is a shared chunk, never an application entry point.
        // Marking it this way also lets single-entry framework manifests consume it.
        output.isEntry = false;

        const directory = posix.dirname(output.fileName);
        if (done.has(directory)) continue;
        done.add(directory);

        for (const file of PAYLOADS) {
          this.emitFile({
            type: 'asset',
            fileName: directory === '.' ? file : posix.join(directory, file),
            source: readFileSync(join(dirname(loaderModule), file)),
          });
        }
      }
    },
  };
}
