'use client';

import { useActionState, useEffect, useRef } from 'react';
import { subscribeNewsletterAction } from '@/lib/actions/newsletter-actions';
import type { ServerActionResponse } from '@/lib/types';

export default function NewsletterForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<
    ServerActionResponse<null> | null,
    FormData
  >(subscribeNewsletterAction, null);

  // Reset the form on successful submission
  useEffect(() => {
    if (state?.success && formRef.current) {
      formRef.current.reset();
    }
  }, [state]);

  return (
    <div>
      <p className="mb-3 text-sm text-neutral-500">
        Be the first to know about new arrivals and exclusive offers.
      </p>

      <form ref={formRef} action={formAction} className="flex gap-2">
        <input
          type="email"
          name="email"
          placeholder="your@email.com"
          required
          className="focus-ring min-w-0 flex-1 rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-900 placeholder:text-neutral-400"
        />
        <button
          type="submit"
          disabled={pending}
          className="focus-ring inline-flex items-center rounded-lg bg-accent-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-accent-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? 'Sending…' : 'Subscribe'}
        </button>
      </form>

      {state?.success && (
        <p className="mt-2 text-xs text-emerald-600">
          You&rsquo;re subscribed! Check your inbox for updates.
        </p>
      )}

      {state?.error && (
        <p className="mt-2 text-xs text-rose-600">{state.error}</p>
      )}
    </div>
  );
}
