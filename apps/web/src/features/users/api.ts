import { apiClient } from '@/lib/api-client';
import type { CreateUserInput, User } from './types';

export function getUsers(): Promise<User[]> {
  return apiClient.get<User[]>('/users', { cache: 'no-store' });
}

export function createUser(input: CreateUserInput): Promise<User> {
  return apiClient.post<User>('/users', input);
}
