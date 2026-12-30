/*
 * Copyright (c) 2025 - 2026 Ping Identity Corporation. All rights reserved.
 *
 * This software may be modified and distributed under the terms
 * of the MIT license. See the LICENSE file for details.
 */
import { FlatCompat } from '@eslint/eslintrc';
import js from '@eslint/js';
import nxEslintPlugin from '@nx/eslint-plugin';
import typescriptEslintEslintPlugin from '@typescript-eslint/eslint-plugin';
import typescriptEslintParser from '@typescript-eslint/parser';
import importPlugin from 'eslint-plugin-import-x';
import packageJson from 'eslint-plugin-package-json';
import simpleImportSort from 'eslint-plugin-simple-import-sort';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const compat = new FlatCompat({
  baseDirectory: dirname(fileURLToPath(import.meta.url)),
  recommendedConfig: js.configs.recommended,
});

export default [
  {
    ignores: [
      '**/dist',
      '**/docs',
      '**/node_modules',
      '**/coverage',
      '**/.vitest',
      '**/tmp',
      '**/vite.config.*.timestamp*',
      '**/vitest.config.*.timestamp*',
      '**/out-tsc',
      '**/test-output',
    ],
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx', '**/*.mjs', '**/*.cjs'],
    ignores: ['**/vite.config.*', '**/vitest.config.*', '**/vitest.setup.*', '**/eslint.config.*'],
    plugins: {
      'local-rules': {
        rules: {
          'ping-copyright': {
            meta: {
              type: 'suggestion',
              messages: { missing: 'Missing Ping Identity copyright header.' },
            },
            create(context) {
              return {
                Program(node) {
                  const src = context.sourceCode;
                  const comments = src.getAllComments();
                  const first = comments[0];
                  if (
                    !first ||
                    first.range[0] > 0 ||
                    !/Copyright[\s\S]*Ping Identity/i.test(first.value)
                  ) {
                    context.report({ node, messageId: 'missing' });
                  }
                },
              };
            },
          },
        },
      },
    },
    rules: {
      'local-rules/ping-copyright': 'warn',
    },
  },
  ...compat.extends('plugin:@typescript-eslint/recommended', 'plugin:prettier/recommended'),
  {
    plugins: {
      '@typescript-eslint': typescriptEslintEslintPlugin,
      '@nx': nxEslintPlugin,
      'import-x': importPlugin,
      'simple-import-sort': simpleImportSort,
    },
  },
  {
    rules: {
      'simple-import-sort/imports': [
        'error',
        {
          groups: [
            // value imports from packages
            ['^\\u0000[^.$]', '^[^.$]'],
            // value imports from relative paths
            ['^\\u0000\\.', '^\\.'],
            // type-only imports from packages
            ['^[^.$].*\\u0000$'],
            // type-only imports from relative paths
            ['^(\\.).*\\u0000$'],
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.mts', '**/*.cts'],
    rules: {
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'separate-type-imports',
        },
      ],
      'import-x/consistent-type-specifier-style': ['error', 'prefer-top-level'],
    },
  },
  {
    languageOptions: {
      parser: typescriptEslintParser,
      parserOptions: {
        ecmaVersion: 2018,
        sourceType: 'module',
      },
    },
  },
  {
    rules: {
      'import-x/extensions': [2, 'ignorePackages'],
      'require-yield': 'off',
      '@typescript-eslint/no-use-before-define': 'warn',
      'max-len': [
        'error',
        {
          code: 100,
        },
      ],
      quotes: [
        'error',
        'single',
        {
          allowTemplateLiterals: true,
        },
      ],
    },
  },
  {
    files: ['**/*.ts', '**/*.tsx', '**/*.js', '**/*.jsx'],
    rules: {
      'import-x/extensions': [2, 'ignorePackages'],
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: [],
          depConstraints: [
            {
              sourceTag: 'scope:e2e',
              onlyDependOnLibsWithTags: ['scope:package'],
            },
            {
              sourceTag: 'scope:package',
              onlyDependOnLibsWithTags: [
                'scope:sdk-utilities',
                'scope:sdk-effects',
                'scope:sdk-types',
              ],
            },
            {
              sourceTag: 'scope:sdk-utilities',
              onlyDependOnLibsWithTags: ['scope:sdk-types'],
            },
            {
              sourceTag: 'scope:sdk-effects',
              onlyDependOnLibsWithTags: ['scope:sdk-utilities', 'scope:sdk-types'],
            },
            {
              sourceTag: 'scope:sdk-config',
              onlyDependOnLibsWithTags: ['scope:sdk-utilities', 'scope:sdk-types'],
            },
            {
              sourceTag: 'scope:sdk-types',
              onlyDependOnLibsWithTags: [],
            },
          ],
        },
      ],
    },
  },
  ...compat
    .config({
      extends: ['plugin:@nx/typescript'],
    })
    .map((config) => ({
      ...config,
      files: ['**/*.ts', '**/*.tsx', '!**/*.spec.ts', '!**/*.test*.ts', '**/*.cts', '**/*.mts'],
      rules: {
        ...config.rules,
        '@typescript-eslint/no-unused-vars': [
          'error',
          {
            ignoreRestSiblings: true,
          },
        ],
      },
    })),
  ...compat
    .config({
      extends: ['plugin:@nx/javascript'],
    })
    .map((config) => ({
      ...config,
      files: ['**/*.js', '**/*.jsx', '**/*.cjs', '**/*.mjs'],
      rules: {
        ...config.rules,
        quotes: [
          'error',
          'single',
          {
            allowTemplateLiterals: true,
          },
        ],
      },
    })),
  {
    files: ['**/*.json'],
    // Override or add rules here
    rules: {},
    languageOptions: {
      parser: await import('jsonc-eslint-parser'),
    },
  },
  {
    files: ['./package.json', './generators.json'],
    rules: {
      '@nx/nx-plugin-checks': 'error',
    },
    languageOptions: {
      parser: await import('jsonc-eslint-parser'),
    },
  },
  {
    ignores: ['**/*.md', 'dist/*', '**/**/tsconfig.spec.vitest-temp.json'],
  },
  packageJson.configs.recommended,
  {
    rules: {
      'package-json/no-empty-fields': 'off',
      'no-useless-assignment': 'warn',
    },
  },
];
