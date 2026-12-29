/*
 *
 * Copyright (c) 2026 Ping Identity Corporation. All right reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 *
 */

import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import type { Plugin } from 'vite';

const PACKAGE_NAME = '@forgerock/recognize';
const DEFAULTS_MODULE = '/src/lib/defs/constants.js';
const RUNTIME_MODULE = '/src/lib/recognize-sdk/index.js';
const LOADER_MODULE = '/src/lib/recognize-sdk/wasm.js';
const DEV_CLIENT_GLOBALS = [
  'const __forgerockRecognizeGlobal = window;',
  'const globalThis = new Proxy(__forgerockRecognizeGlobal, {',
  '  get(target, key) {',
  "    return key === 'process' ? undefined : Reflect.get(target, key, target);",
  '  },',
  '});',
].join('\n');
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
 * this plugin emits the payloads as Rollup assets and points all three default URLs at
 * their emitted files. Rollup turns those references into concrete asset URLs, allowing
 * a downstream Vite build to discover and emit them again. The loader and the vendored
 * SDK files are never modified.
 *
 * In development it only keeps `@forgerock/recognize` out of dependency pre-bundling,
 * which would otherwise move the loader away from its payloads.
 */
export function recognizeVite(): Plugin {
  let isBuild = false;

  return {
    name: '@forgerock/recognize:vite',

    applyToEnvironment: (environment) => environment.name === 'client',

    config(_config, { command }) {
      isBuild = command === 'build';
      return isBuild ? undefined : { optimizeDeps: { exclude: [PACKAGE_NAME] } };
    },

    configResolved(config) {
      // Some SSR bundlers flatten dynamic imports into their server output. Keep the
      // wrapper external outside the browser so its lazy, browser-only SDK stays off SSR.
      for (const environment of Object.values(config.environments)) {
        if (environment.consumer === 'client') continue;

        const external = environment.build.rollupOptions.external;
        if (typeof external === 'function') {
          environment.build.rollupOptions.external = (source, importer, isResolved) =>
            source === PACKAGE_NAME || external(source, importer, isResolved);
          continue;
        }

        const dependencies = Array.isArray(external) ? external : external ? [external] : [];
        if (!dependencies.includes(PACKAGE_NAME)) dependencies.push(PACKAGE_NAME);
        environment.build.rollupOptions.external = dependencies;
      }
    },

    transform(code, id) {
      // Native package modules carry a cache-busting query in Vite development.
      const normalizedId = id.replace(/[?#].*$/, '').replace(/\\/g, '/');
      if (
        !isBuild &&
        this.environment.config.consumer === 'client' &&
        (isRecognizeModule(normalizedId, RUNTIME_MODULE) ||
          isRecognizeModule(normalizedId, LOADER_MODULE))
      ) {
        // Some SSR dev clients expose `process.env`. The vendored runtime captures
        // globalThis and mistakes that object for Node. Hide only the property within
        // this module, preserving both the actual global and the vendored function
        // bodies: changing those bodies would activate the SDK's integrity checks.
        return { code: `${DEV_CLIENT_GLOBALS}\n${code}`, map: null };
      }
      if (!isBuild || !isRecognizeModule(normalizedId, DEFAULTS_MODULE)) return null;

      const present = DEFAULTS.filter(([name, file]) => code.includes(declaration(name, file)));
      if (present.length === 0) return null;

      // Referencing the loader by chunk means the default script URL and the SDK's own
      // dynamic import share a single emitted file, so nothing is duplicated.
      const sdkDirectory = join(dirname(normalizedId), '../recognize-sdk');
      const loader = this.emitFile({
        type: 'chunk',
        id: join(sdkDirectory, 'wasm.js'),
      });

      let transformed = code;
      for (const [name, file] of present) {
        const reference =
          file === 'wasm.js'
            ? loader
            : this.emitFile({
                type: 'asset',
                name: file,
                source: readFileSync(join(sdkDirectory, file)),
              });
        transformed = transformed.replace(
          declaration(name, file),
          `export const ${name} = new URL(import.meta.ROLLUP_FILE_URL_${reference}, import.meta.url).href;`,
        );
      }
      return { code: transformed, map: null };
    },

    generateBundle(_options, bundle) {
      for (const output of Object.values(bundle)) {
        if (output.type !== 'chunk') continue;

        const loaderModule = output.moduleIds.find((id) =>
          isRecognizeModule(id.replace(/\\/g, '/'), LOADER_MODULE),
        );
        if (!loaderModule) continue;

        // Recognize's loader is a shared chunk, never an application entry point.
        // Marking it this way also lets single-entry framework manifests consume it.
        output.isEntry = false;
      }
    },
  };
}
