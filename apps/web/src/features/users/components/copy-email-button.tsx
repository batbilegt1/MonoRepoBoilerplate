'use client';

import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCopyToClipboard } from '@/hooks/use-copy-to-clipboard';

export function CopyEmailButton({ email }: { email: string }) {
  const { copied, copy } = useCopyToClipboard();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label={copied ? 'Copied' : 'Copy email'}
      onClick={() => void copy(email)}
    >
      {copied ? <Check className="text-primary" /> : <Copy />}
    </Button>
  );
}
