# @repo/tsconfig

Shared base `tsconfig.json` files, extended by every app and package instead of duplicating compiler options.

- `base.json` — strict settings shared by everything (`strict`, `noUncheckedIndexedAccess`, modern target).
- `nestjs.json` — extends `base.json` with CommonJS + decorator metadata for NestJS.
- `nextjs.json` — extends `base.json` with bundler resolution + JSX for Next.js.

## Usage

```json
{
  "extends": "@repo/tsconfig/nestjs.json",
  "compilerOptions": {
    "outDir": "./dist"
  },
  "include": ["src/**/*.ts"]
}
```

`baseUrl`/`paths` (`@/*`, `~/*`) are intentionally **not** set here - TypeScript
resolves a base config's `baseUrl`/`paths` relative to the file that declares
them, not the file that extends it. Each app declares its own `baseUrl` and
`paths` in its own `tsconfig.json` instead.
