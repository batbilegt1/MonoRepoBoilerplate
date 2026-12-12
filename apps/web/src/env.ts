import { z } from 'zod';

const envSchema = z.object({
  API_INTERNAL_URL: z.url('API_INTERNAL_URL must be a valid URL').default('http://localhost:4000'),
});

const parsed = envSchema.safeParse({
  API_INTERNAL_URL: process.env.API_INTERNAL_URL,
});

if (!parsed.success) {
  const formatted = parsed.error.issues
    .map((issue) => `  - ${issue.path.join('.') || '(root)'}: ${issue.message}`)
    .join('\n');
  throw new Error(`\nInvalid environment variables:\n${formatted}\n`);
}

export const env = parsed.data;
