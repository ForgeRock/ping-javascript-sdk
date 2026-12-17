/*
 *
 * Copyright (c) 2026 Ping Identity Corporation. All right reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 *
 */
const { copyFileSync, mkdirSync, readFileSync } = require('node:fs');
const { dirname, join, resolve } = require('node:path');

const declarations = [
  ['DEFAULT_WASM_BINARY_URL', 'wasm.wasm'],
  ['DEFAULT_WASM_DATA_URL', 'wasm.data'],
  ['DEFAULT_WASM_SCRIPT_URL', 'wasm.js'],
];

function ownsModule(id) {
  if (!id.endsWith('/src/lib/defs/constants.js')) return false;

  for (const levels of [3, 4]) {
    const root = resolve(dirname(id), ...Array(levels).fill('..'));
    try {
      const manifest = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
      return manifest.name === '@forgerock/recognize';
    } catch (error) {
      if (error.code !== 'ENOENT') return false;
    }
  }
  return false;
}

/** Export original payloads with matching browser URLs for Recognize's defaults. */
module.exports = function recognizeTurbopackLoader(source) {
  const resource = this.resourcePath.replace(/\\/g, '/');
  if (!ownsModule(resource)) return source;

  const { development = false, distDir = '.next' } = this.getOptions();
  const outputDirectory = join(
    process.cwd(),
    distDir,
    development ? 'dev/static' : 'static',
    'recognize',
  );
  mkdirSync(outputDirectory, { recursive: true });

  let transformed = source;
  for (const [name, file] of declarations) {
    copyFileSync(join(dirname(resource), '../recognize-sdk', file), join(outputDirectory, file));

    const original = `export const ${name} = new URL('../recognize-sdk/${file}', import.meta.url).href;`;
    const replacement = `export const ${name} = new URL('/_next/static/recognize/${file}', location.origin).href;`;
    transformed = transformed.replace(original, replacement);
  }

  return transformed;
};
