import tseslint from 'typescript-eslint';
import prettier from 'eslint-config-prettier';
import { core, jsOverrides } from './base.js';

/**
 * ESLint config for NestJS apps. Relaxes a few rules that conflict with
 * Nest's decorator-driven, class-based patterns (empty modules, DI-only
 * constructors, etc).
 */
export const nest = tseslint.config(
  ...core,
  {
    files: ['**/*.{ts,mts,cts}'],
    rules: {
      '@typescript-eslint/no-extraneous-class': 'off',
      '@typescript-eslint/no-useless-constructor': 'off',
      '@typescript-eslint/no-empty-function': ['warn', { allow: ['constructors'] }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      '@typescript-eslint/explicit-module-boundary-types': 'off',
    },
  },
  jsOverrides,
  prettier,
);

export default nest;
