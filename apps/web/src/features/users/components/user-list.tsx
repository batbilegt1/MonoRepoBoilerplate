import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { getUsers } from '../api';
import { CopyEmailButton } from './copy-email-button';

export async function UserList() {
  let users: Awaited<ReturnType<typeof getUsers>>;

  try {
    users = await getUsers();
  } catch {
    // Render the failure inline rather than throwing to app/error.tsx: this
    // streams inside a Suspense boundary, so throwing would leave the
    // server-rendered HTML stuck on the loading fallback until hydration.
    return (
      <p className="text-destructive text-sm">
        Could not reach the API. Is it running on {process.env.NEXT_PUBLIC_API_URL}, and is whether
        the PostgreSQL database is running and DATABASE_URL is configured correctly?
      </p>
    );
  }

  if (users.length === 0) {
    return (
      <p className="text-muted-foreground text-sm">No users yet - create the first one below.</p>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {users.map((user) => (
        <li key={user.id}>
          <Card>
            <CardHeader>
              <CardTitle>{user.name ?? 'Unnamed user'}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-2 pt-0">
              <span className="text-muted-foreground text-xs">
                Joined {new Date(user.createdAt).toLocaleDateString()}
              </span>
              <CopyEmailButton email={user.email} />
            </CardContent>
          </Card>
        </li>
      ))}
    </ul>
  );
}
