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

import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const declarations = [
  ['DEFAULT_WASM_BINARY_URL', 'wasm.wasm'],
  ['DEFAULT_WASM_DATA_URL', 'wasm.data'],
  ['DEFAULT_WASM_SCRIPT_URL', 'wasm.js'],
] as const;

const loader = createRequire(import.meta.url)('./turbopack-loader.cjs') as (
  this: {
    resourcePath: string;
    getOptions(): { development: boolean; distDir: string };
  },
  source: string,
) => string;

describe('withRecognize Turbopack loader', () => {
  let temp: string;

  beforeEach(() => {
    temp = mkdtempSync(join(tmpdir(), 'recognize-next-loader-'));
  });

  afterEach(() => {
    vi.restoreAllMocks();
    rmSync(temp, { recursive: true, force: true });
  });

  it.each([
    ['development', true, 'dev/static'],
    ['production', false, 'static'],
  ] as const)('copies payloads to the Next %s directory', (_mode, development, output) => {
    const project = join(temp, 'project');
    const packageRoot = join(project, 'node_modules/@forgerock/recognize');
    const defs = join(packageRoot, 'dist/src/lib/defs');
    const sdk = join(packageRoot, 'dist/src/lib/recognize-sdk');
    mkdirSync(defs, { recursive: true });
    mkdirSync(sdk, { recursive: true });
    writeFileSync(
      join(packageRoot, 'package.json'),
      JSON.stringify({ name: '@forgerock/recognize' }),
    );
    const source = declarations
      .map(
        ([name, file]) =>
          `export const ${name} = new URL('../recognize-sdk/${file}', import.meta.url).href;`,
      )
      .join('\n');
    writeFileSync(join(defs, 'constants.js'), source);
    for (const [, file] of declarations) writeFileSync(join(sdk, file), `${file}-payload`);

    vi.spyOn(process, 'cwd').mockReturnValue(project);
    const transformed = loader.call(
      {
        resourcePath: join(defs, 'constants.js'),
        getOptions: () => ({ development, distDir: 'custom-dist' }),
      },
      source,
    );

    for (const [name, file] of declarations) {
      const expectedUrl = `new URL('/_next/static/recognize/${file}', location.origin).href`;
      expect(transformed).toContain(`export const ${name} = ${expectedUrl};`);
      expect(readFileSync(join(project, 'custom-dist', output, 'recognize', file), 'utf8')).toBe(
        `${file}-payload`,
      );
    }
  });
});
