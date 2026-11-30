'use client';

import { useActionState, useEffect, useRef } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { createUserAction, type CreateUserFormState } from '../actions';

const initialState: CreateUserFormState = { status: 'idle' };

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Creating…' : 'Create user'}
    </Button>
  );
}

export function CreateUserForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useActionState(createUserAction, initialState);

  useEffect(() => {
    if (state.status === 'success') {
      formRef.current?.reset();
    }
  }, [state.status]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" placeholder="ada@example.com" required />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" type="text" placeholder="Ada Lovelace" />
      </div>
      {state.status === 'error' && <p className="text-destructive text-sm">{state.message}</p>}
      {state.status === 'success' && <p className="text-muted-foreground text-sm">User created.</p>}
      <SubmitButton />
    </form>
  );
}
