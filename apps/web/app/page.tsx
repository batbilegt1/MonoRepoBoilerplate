import { Suspense } from 'react';
import { PageHeader } from '@/components/page-header';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { CreateUserForm } from '@/features/users/components/create-user-form';
import { UserList } from '@/features/users/components/user-list';

export default function HomePage() {
  return (
    <main className="mx-auto flex max-w-2xl flex-col gap-8 px-6 py-16">
      <PageHeader
        title="Users"
        description="Fetched from the NestJS API and rendered as a Server Component."
      />

      <section className="flex flex-col gap-3">
        <Suspense fallback={<p className="text-muted-foreground text-sm">Loading users…</p>}>
          <UserList />
        </Suspense>
      </section>

      <Card>
        <CardHeader>
          <CardTitle>Add a user</CardTitle>
          <CardDescription>Calls POST /users and revalidates this page.</CardDescription>
        </CardHeader>
        <CardContent>
          <CreateUserForm />
        </CardContent>
      </Card>
    </main>
  );
}
