# @repo/eslint-config

Shared flat ESLint (v10+) configuration.

- `base.js` — TypeScript-aware base config (typescript-eslint `recommendedTypeChecked`, unused-imports, `eslint-config-prettier` last so formatting rules never conflict with Prettier).
- `nest.js` — extends `base.js`, relaxes rules that fight NestJS's decorator/DI patterns.
- `next.js` — extends `base.js`, adds React, React Hooks, and `@next/eslint-plugin-next` (`core-web-vitals`).

## Usage

```js
// apps/api/eslint.config.js
import { nest } from '@repo/eslint-config/nest';

export default nest;
```

```js
// apps/web/eslint.config.js
import { next } from '@repo/eslint-config/next';

export default next;
```
