/*
 *
 * Copyright (c) 2026 Ping Identity Corporation. All right reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 *
 */

/// <reference types="vitest/globals" />

import { existsSync, mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { recognizeVite } from './index.js';

const cwd = process.cwd();
const PACKAGE_ROOT = existsSync(join(cwd, 'src/lib/recognize-sdk/wasm.wasm'))
  ? cwd
  : join(cwd, 'packages/recognize');
const SDK = join(PACKAGE_ROOT, 'src/lib/recognize-sdk');

const DECLARATIONS = [
  "export const DEFAULT_WASM_BINARY_URL = new URL('../recognize-sdk/wasm.wasm', import.meta.url).href;",
  "export const DEFAULT_WASM_DATA_URL = new URL('../recognize-sdk/wasm.data', import.meta.url).href;",
  "export const DEFAULT_WASM_SCRIPT_URL = new URL('../recognize-sdk/wasm.js', import.meta.url).href;",
];
const CONSTANTS = `const keep = 1;\n${DECLARATIONS.join('\n')}\nexport { keep };\n`;

interface Emitted {
  type: string;
  fileName?: string;
  source?: Buffer;
  name?: string;
  id?: string;
}
interface HookContext {
  emitFile(file: Emitted): string;
  environment: { config: { consumer: string } };
}
/** The hooks under test, typed narrowly instead of Vite's broad `ObjectHook` unions. */
interface TestPlugin {
  name: string;
  applyToEnvironment(environment: { name: string }): boolean;
  config(
    config: object,
    env: { command: 'build' | 'serve'; mode: string },
  ): { optimizeDeps: { exclude: string[] } } | undefined;
  transform(this: HookContext, code: string, id: string): { code: string } | null;
  generateBundle(this: HookContext, options: object, bundle: Record<string, unknown>): void;
}

let temp: string;

/** Create a fake package and return its `lib` directory. */
function makePackage(root: string, name: string, layout: 'src' | 'dist'): string {
  const lib = join(root, layout === 'src' ? 'src/lib' : 'dist/src/lib');
  mkdirSync(join(lib, 'defs'), { recursive: true });
  mkdirSync(join(lib, 'recognize-sdk'), { recursive: true });
  writeFileSync(join(lib, 'recognize-sdk/wasm.wasm'), 'wasm');
  writeFileSync(join(lib, 'recognize-sdk/wasm.data'), 'data');
  writeFileSync(join(root, 'package.json'), JSON.stringify({ name }));
  return lib;
}

function createPlugin(command: 'build' | 'serve' = 'build'): TestPlugin {
  const plugin = recognizeVite() as unknown as TestPlugin;
  plugin.config({}, { command, mode: 'test' });
  return plugin;
}

function runTransform(plugin: TestPlugin, code: string, id: string) {
  const emitFile = vi.fn((file: Emitted) =>
    file.type === 'chunk' ? 'LOADER' : file.name === 'wasm.wasm' ? 'WASM' : 'DATA',
  );
  return {
    result: plugin.transform.call(
      { emitFile, environment: { config: { consumer: 'client' } } },
      code,
      id,
    ),
    emitFile,
  };
}

function runGenerateBundle(plugin: TestPlugin, bundle: Record<string, unknown>): Emitted[] {
  const emitted: Emitted[] = [];
  const emitFile = (file: Emitted) => {
    emitted.push(file);
    return 'REF';
  };
  plugin.generateBundle.call(
    { emitFile, environment: { config: { consumer: 'client' } } },
    {},
    bundle,
  );
  return emitted;
}

const loaderChunk = (fileName: string, moduleId: string) => ({
  type: 'chunk',
  fileName,
  moduleIds: [moduleId],
});

beforeEach(() => {
  temp = mkdtempSync(join(tmpdir(), 'recognize-vite-'));
});
afterEach(() => {
  rmSync(temp, { recursive: true, force: true });
});

describe('recognizeVite', () => {
  it('exposes the expected name and hooks', () => {
    const plugin = recognizeVite();
    expect(plugin.name).toBe('@forgerock/recognize:vite');
    expect(typeof plugin.config).toBe('function');
    expect(typeof plugin.transform).toBe('function');
    expect(typeof plugin.generateBundle).toBe('function');
  });
});

describe('config hook', () => {
  it('keeps the package out of dependency pre-bundling in development', () => {
    const plugin = recognizeVite() as unknown as TestPlugin;
    expect(plugin.config({}, { command: 'serve', mode: 'development' })).toEqual({
      optimizeDeps: { exclude: ['@forgerock/recognize'] },
    });
  });

  it('does not change the configuration for builds', () => {
    const plugin = recognizeVite() as unknown as TestPlugin;
    expect(plugin.config({}, { command: 'build', mode: 'production' })).toBeUndefined();
  });
});

describe('transform hook', () => {
  it.each(['index.js', 'wasm.js'])(
    'hides a Node-style process only within the vendored development client %s',
    (file) => {
      const lib = makePackage(join(temp, 'pkg'), '@forgerock/recognize', 'dist');
      const source = 'globalThis.sdkReady = true; globalThis.sdkProcess = globalThis.process;';
      const runtimeId = `${join(lib, 'recognize-sdk', file)}?v=development`;
      const plugin = createPlugin('serve');
      const context = (consumer: string): HookContext => ({
        emitFile: () => 'REF',
        environment: { config: { consumer } },
      });

      expect(plugin.applyToEnvironment({ name: 'client' })).toBe(true);
      expect(plugin.applyToEnvironment({ name: 'ssr' })).toBe(false);

      const result = plugin.transform.call(context('client'), source, runtimeId);
      expect(result?.code).toContain('const globalThis = new Proxy(');
      expect(result?.code).toContain("key === 'process' ? undefined");
      expect(result?.code).toContain('Reflect.get(target, key, target)');
      expect(result?.code.endsWith(source)).toBe(true);

      const syntheticProcess = { env: { TSS_SHELL: 'true' } };
      const windowMock = { process: syntheticProcess };
      new Function('window', result?.code ?? '')(windowMock);
      expect(windowMock.process).toBe(syntheticProcess);
      expect(windowMock).toMatchObject({ sdkReady: true, sdkProcess: undefined });

      expect(plugin.transform.call(context('server'), source, runtimeId)).toBeNull();
      expect(createPlugin().transform.call(context('client'), source, runtimeId)).toBeNull();
    },
  );

  it('does not isolate a runtime belonging to another package', () => {
    const lib = makePackage(join(temp, 'other'), 'some-other-package', 'dist');
    expect(
      runTransform(
        createPlugin('serve'),
        'globalThis.sdkReady = true;',
        join(lib, 'recognize-sdk/index.js'),
      ).result,
    ).toBeNull();
  });

  it('does nothing outside a build', () => {
    const lib = makePackage(join(temp, 'pkg'), '@forgerock/recognize', 'src');
    const { result, emitFile } = runTransform(
      createPlugin('serve'),
      CONSTANTS,
      join(lib, 'defs/constants.js'),
    );
    expect(result).toBeNull();
    expect(emitFile).not.toHaveBeenCalled();
  });

  it('ignores unrelated modules', () => {
    const lib = makePackage(join(temp, 'pkg'), '@forgerock/recognize', 'src');
    const { result } = runTransform(createPlugin(), CONSTANTS, join(lib, 'defs/other.js'));
    expect(result).toBeNull();
  });

  it('ignores same-layout modules of an unrelated package', () => {
    const lib = makePackage(join(temp, 'other'), 'some-other-package', 'src');
    const { result, emitFile } = runTransform(
      createPlugin(),
      CONSTANTS,
      join(lib, 'defs/constants.js'),
    );
    expect(result).toBeNull();
    expect(emitFile).not.toHaveBeenCalled();
  });

  it.each(['src', 'dist'] as const)('rewrites the three declarations in a %s layout', (layout) => {
    const lib = makePackage(join(temp, 'pkg'), '@forgerock/recognize', layout);
    const { result, emitFile } = runTransform(
      createPlugin(),
      CONSTANTS,
      join(lib, 'defs/constants.js'),
    );

    expect(emitFile).toHaveBeenNthCalledWith(1, {
      type: 'chunk',
      id: join(lib, 'recognize-sdk/wasm.js'),
    });
    expect(emitFile).toHaveBeenNthCalledWith(2, {
      type: 'asset',
      name: 'wasm.wasm',
      source: Buffer.from('wasm'),
    });
    expect(emitFile).toHaveBeenNthCalledWith(3, {
      type: 'asset',
      name: 'wasm.data',
      source: Buffer.from('data'),
    });
    expect(result?.code).toBe(
      [
        'const keep = 1;',
        'export const DEFAULT_WASM_BINARY_URL = new URL(import.meta.ROLLUP_FILE_URL_WASM, import.meta.url).href;',
        'export const DEFAULT_WASM_DATA_URL = new URL(import.meta.ROLLUP_FILE_URL_DATA, import.meta.url).href;',
        'export const DEFAULT_WASM_SCRIPT_URL = new URL(import.meta.ROLLUP_FILE_URL_LOADER, import.meta.url).href;',
        'export { keep };',
        '',
      ].join('\n'),
    );
  });

  it('recognizes a pnpm-style symlinked package', () => {
    const real = join(temp, 'store/@forgerock+recognize/node_modules/@forgerock/recognize');
    const lib = makePackage(real, '@forgerock/recognize', 'dist');
    mkdirSync(join(temp, 'app/node_modules/@forgerock'), { recursive: true });
    const link = join(temp, 'app/node_modules/@forgerock/recognize');
    symlinkSync(real, link);

    const viaLink = join(link, 'dist/src/lib/defs/constants.js');
    expect(runTransform(createPlugin(), CONSTANTS, viaLink).result).not.toBeNull();
    expect(
      runTransform(createPlugin(), CONSTANTS, join(lib, 'defs/constants.js')).result,
    ).not.toBeNull();
  });
});

describe('generateBundle hook', () => {
  const loaderId = join(SDK, 'wasm.js');

  it('does not emit loader-relative payload copies', () => {
    const emitted = runGenerateBundle(createPlugin(), {
      'assets/wasm-abc.js': loaderChunk('assets/wasm-abc.js', loaderId),
      'assets/wasm-dup.js': loaderChunk('assets/wasm-dup.js', loaderId),
    });

    expect(emitted).toEqual([]);
  });

  it('marks the Recognize loader as a shared chunk, not an application entry', () => {
    const loader = { ...loaderChunk('assets/wasm-abc.js', loaderId), isEntry: true };
    const applicationEntry = {
      ...loaderChunk('index.js', join(PACKAGE_ROOT, 'src/pages/index.js')),
      isEntry: true,
    };

    runGenerateBundle(createPlugin(), { loader, application: applicationEntry });

    expect(loader.isEntry).toBe(false);
    expect(applicationEntry.isEntry).toBe(true);
  });

  it('marks root-level and nested loader chunks without emitting directory copies', () => {
    const root = { ...loaderChunk('wasm.js', loaderId), isEntry: true };
    const nested = { ...loaderChunk('a/b/wasm-1.js', loaderId), isEntry: true };
    const emitted = runGenerateBundle(createPlugin(), { root, nested });

    expect(root.isEntry).toBe(false);
    expect(nested.isEntry).toBe(false);
    expect(emitted).toEqual([]);
  });

  it('emits nothing for unrelated chunks, the pthread loader, assets or other packages', () => {
    const other = makePackage(join(temp, 'other'), 'some-other-package', 'src');
    const emitted = runGenerateBundle(createPlugin(), {
      'a.js': loaderChunk('a.js', join(PACKAGE_ROOT, 'src/lib/recognize.ts')),
      'b.js': loaderChunk('b.js', join(SDK, 'pthreads/wasm.js')),
      'c.js': loaderChunk('c.js', join(other, 'recognize-sdk/wasm.js')),
      'd.wasm': { type: 'asset', fileName: 'd.wasm' },
    });

    expect(emitted).toEqual([]);
  });
});
