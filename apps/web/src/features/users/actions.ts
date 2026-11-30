'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { ApiError } from '@/types/api';
import { createUser } from './api';

const createUserSchema = z.object({
  email: z.email('Enter a valid email address'),
  name: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((value) => (value ? value : undefined)),
});

export type CreateUserFormState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
};

export async function createUserAction(
  _prevState: CreateUserFormState,
  formData: FormData,
): Promise<CreateUserFormState> {
  const parsed = createUserSchema.safeParse({
    email: formData.get('email'),
    name: formData.get('name'),
  });

  if (!parsed.success) {
    return { status: 'error', message: parsed.error.issues[0]?.message ?? 'Invalid input' };
  }

  try {
    await createUser(parsed.data);
  } catch (error) {
    const message = error instanceof ApiError ? error.message : 'Failed to create user';
    return { status: 'error', message };
  }

  revalidatePath('/');
  return { status: 'success' };
}
