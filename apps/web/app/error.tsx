'use client';

import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/page-header';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex max-w-2xl flex-col items-start gap-6 px-6 py-16">
      <PageHeader
        title="Something went wrong"
        description="The API request failed. Check that the API is running and that DATABASE_URL points at a real Prisma Postgres database."
      />
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
