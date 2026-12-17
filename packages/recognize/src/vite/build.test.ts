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

import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { build } from 'vite';

import { recognizeVite } from './index.js';

const cwd = process.cwd();
const PACKAGE_ROOT = existsSync(join(cwd, 'src/lib/recognize-sdk/wasm.wasm'))
  ? cwd
  : join(cwd, 'packages/recognize');
const SDK = join(PACKAGE_ROOT, 'src/lib/recognize-sdk');
// Requires `nx build recognize` (wired via the nxTest target's dependsOn).
const DIST_SDK = join(PACKAGE_ROOT, 'dist/src/lib/recognize-sdk');

function listFiles(dir: string, prefix = ''): string[] {
  return readdirSync(join(dir, prefix), { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? listFiles(dir, join(prefix, entry.name)) : [join(prefix, entry.name)],
  );
}

describe('recognizeVite Vite build', () => {
  let temp: string;
  beforeAll(() => {
    temp = mkdtempSync(join(tmpdir(), 'recognize-build-'));
  });
  afterAll(() => {
    rmSync(temp, { recursive: true, force: true });
  });

  it('keeps payload URLs discoverable through a downstream build without the plugin', async () => {
    const libraryEntry = join(temp, 'downstream-library.js');
    writeFileSync(
      libraryEntry,
      `import { recognize } from ${JSON.stringify(join(PACKAGE_ROOT, 'dist/src/index.js'))};
window.__test = recognize;
export { recognize };
`,
    );
    const libraryDir = join(temp, 'downstream-widget');

    await build({
      root: temp,
      logLevel: 'silent',
      configFile: false,
      plugins: [recognizeVite()],
      build: {
        outDir: libraryDir,
        emptyOutDir: true,
        target: 'esnext',
        minify: false,
        lib: { entry: libraryEntry, formats: ['es'], fileName: 'main' },
      },
    });

    const consumerEntry = join(temp, 'downstream-consumer.js');
    writeFileSync(
      consumerEntry,
      `import { recognize } from './downstream-widget/main.mjs';
window.__test = recognize;
`,
    );
    const consumerDir = join(temp, 'downstream-app');

    await build({
      root: temp,
      logLevel: 'silent',
      configFile: false,
      build: {
        outDir: consumerDir,
        emptyOutDir: true,
        target: 'esnext',
        minify: false,
        rollupOptions: { input: consumerEntry },
      },
    });

    const files = listFiles(consumerDir);
    const wasmFiles = files.filter((file) => file.endsWith('.wasm'));
    const dataFiles = files.filter((file) => file.endsWith('.data'));
    expect(wasmFiles).toHaveLength(1);
    expect(dataFiles).toHaveLength(1);
    expect(
      readFileSync(join(consumerDir, wasmFiles[0] ?? '')).equals(
        readFileSync(join(SDK, 'wasm.wasm')),
      ),
    ).toBe(true);
    expect(
      readFileSync(join(consumerDir, dataFiles[0] ?? '')).equals(
        readFileSync(join(SDK, 'wasm.data')),
      ),
    ).toBe(true);

    const payloadReferences = files
      .filter((file) => /\.m?js$/.test(file))
      .flatMap((file) => {
        const code = readFileSync(join(consumerDir, file), 'utf8');
        return [
          ...code.matchAll(/new URL\((['"])([^'"]+\.(?:wasm|data))\1\s*,\s*import\.meta\.url\)/g),
        ].map((match) => {
          const url = match[2] ?? '';
          return url.startsWith('/') ? url.slice(1) : join(dirname(file), url);
        });
      });
    expect(payloadReferences).toHaveLength(2);
    for (const reference of payloadReferences) {
      expect(existsSync(join(consumerDir, reference)), reference).toBe(true);
    }
  }, 120_000);

  it('shares one loader graph and emits the payloads once', async () => {
    const entry = join(temp, 'main.js');
    writeFileSync(
      entry,
      `import { recognize } from ${JSON.stringify(join(PACKAGE_ROOT, 'dist/src/index.js'))};
import tiny from './tiny.svg';
window.__test = { recognize, tiny };
const sdk = await import(${JSON.stringify(join(DIST_SDK, 'index.js'))});
window.__sdk = sdk;
`,
    );
    writeFileSync(join(temp, 'tiny.svg'), '<svg xmlns="http://www.w3.org/2000/svg"></svg>');
    const outDir = join(temp, 'out');

    await build({
      root: temp,
      logLevel: 'silent',
      configFile: false,
      plugins: [recognizeVite()],
      build: {
        outDir,
        emptyOutDir: true,
        target: 'esnext',
        minify: false,
        sourcemap: true,
        lib: { entry, formats: ['es'], fileName: 'main' },
      },
    });

    const files = listFiles(outDir);
    const wasmFiles = files.filter((file) => file.endsWith('wasm.wasm'));
    const dataFiles = files.filter((file) => file.endsWith('wasm.data'));
    expect(wasmFiles).toHaveLength(1);
    expect(dataFiles).toHaveLength(1);
    expect(files.some((file) => file.startsWith('recognize/'))).toBe(false);
    expect(
      readFileSync(join(outDir, wasmFiles[0] ?? '')).equals(readFileSync(join(SDK, 'wasm.wasm'))),
    ).toBe(true);
    expect(
      readFileSync(join(outDir, dataFiles[0] ?? '')).equals(readFileSync(join(SDK, 'wasm.data'))),
    ).toBe(true);

    const js = files.filter((file) => /\.m?js$/.test(file));
    const normalLoaders = js.filter((file) => {
      const map = JSON.parse(readFileSync(join(outDir, `${file}.map`), 'utf8')) as {
        sources: string[];
      };
      return map.sources.some((source) => source.endsWith('/dist/src/lib/recognize-sdk/wasm.js'));
    });
    expect(normalLoaders).toHaveLength(1);
    const all = js.map((file) => readFileSync(join(outDir, file), 'utf8')).join('\n');
    expect(all).not.toContain('data:application/wasm');
    expect(all).not.toContain('data:application/octet-stream');
    expect(all).toContain('data:image/svg+xml');
  }, 120_000);
});
