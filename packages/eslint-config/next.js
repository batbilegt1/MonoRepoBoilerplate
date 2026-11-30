import tseslint from 'typescript-eslint';
import nextPlugin from '@next/eslint-plugin-next';
import reactPlugin from 'eslint-plugin-react';
import reactHooksPlugin from 'eslint-plugin-react-hooks';
import prettier from 'eslint-config-prettier';
import globals from 'globals';
import { core, jsOverrides } from './base.js';

/**
 * ESLint config for Next.js (App Router) apps.
 */
export const next = tseslint.config(
  ...core,
  {
    files: ['**/*.{ts,tsx}'],
    ...reactPlugin.configs.flat.recommended,
  },
  {
    files: ['**/*.{ts,tsx}'],
    ...reactPlugin.configs.flat['jsx-runtime'],
  },
  {
    files: ['**/*.{ts,tsx}'],
    ...reactHooksPlugin.configs.flat.recommended,
  },
  {
    files: ['**/*.{ts,tsx}'],
    // @next/eslint-plugin-next also ships legacy eslintrc-shaped configs, so
    // build the flat config by hand from its rule maps rather than spreading
    // `configs['core-web-vitals']` directly.
    plugins: { '@next/next': nextPlugin },
    rules: {
      ...nextPlugin.configs.recommended.rules,
      ...nextPlugin.configs['core-web-vitals'].rules,
    },
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.node,
      },
    },
    settings: {
      react: {
        version: 'detect',
      },
    },
    rules: {
      // The App Router compiles JSX with the automatic runtime.
      'react/react-in-jsx-scope': 'off',
      'react/prop-types': 'off',
      // Passing an async Server Action to <form action={...}> is the
      // documented pattern, not a misused promise.
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],
    },
  },
  jsOverrides,
  prettier,
);

export default next;
