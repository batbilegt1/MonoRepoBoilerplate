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
        description="Something went wrong. Check that the API and PostgreSQL database are running and that your environment variables are configured correctly."
      />
      <Button type="button" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
