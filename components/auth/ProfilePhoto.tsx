'use client';

import { useState } from 'react';

export function ProfilePhoto({ url, name }: { url: string | null; name: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  if (!url || failedUrl === url) {
    return <div className="flex h-20 w-20 items-center justify-center rounded-full bg-stone-100 text-center text-xs text-stone-600">No profile photo</div>;
  }
  // Avatar URLs are supplied by the API and need no Next.js image optimization.
  // eslint-disable-next-line @next/next/no-img-element
  return <img className="h-20 w-20 rounded-full object-cover" src={url} alt={`Profile photo of ${name}`} onError={() => setFailedUrl(url)} />;
}
