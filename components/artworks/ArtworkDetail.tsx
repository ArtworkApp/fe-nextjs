'use client';
import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { apiBaseUrl } from '../../lib/apiBaseUrl';
import { artworkDetailSchema, imageUrl, type ArtworkDetailData } from '../../lib/artworks/detail';
import { formatArtworkPrice } from '../../lib/artworks/price';
import { parseArtworkQuery, serializeArtworkQuery } from '../../lib/artworks/query';
import { SiteHeader } from '../SiteHeader';

function catalogHref(from: string | null): string {
  if (!from) return '/artworks';
  const parsed = parseArtworkQuery(new URLSearchParams(from));
  const query = serializeArtworkQuery(parsed).toString();
  return query ? `/artworks?${query}` : '/artworks';
}

export function ArtworkDetail({ id }: { id: string }) {
  const [data, setData] = useState<ArtworkDetailData | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [retry, setRetry] = useState(0);
  const [selected, setSelected] = useState('');
  const [failed, setFailed] = useState(false);
  const backHref = catalogHref(typeof window === 'undefined'
    ? null
    : new URLSearchParams(window.location.search).get('from'));
  useEffect(() => {
    const controller = new AbortController();
    // Clear the previous artwork as soon as the requested ID changes.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState('loading'); setData(null);
    fetch(`${apiBaseUrl() ?? '/api/v1'}/artworks/${encodeURIComponent(id)}`, { signal: controller.signal, cache: 'no-store' })
      .then(async response => {
        if (response.status === 404 || response.status === 400) { if (!controller.signal.aborted) setState('missing'); return; }
        if (!response.ok) throw new Error('Request failed');
        const artwork = artworkDetailSchema.parse(await response.json());
        if (artwork.id !== id) throw new Error('Artwork ID mismatch');
        if (controller.signal.aborted) return;
        setData(artwork); setSelected(artwork.primaryImage?.id ?? artwork.images[0]?.id ?? ''); setFailed(false); setState('ready');
      }).catch(() => { if (!controller.signal.aborted) setState('error'); });
    return () => controller.abort();
  }, [id, retry]);
  const image = data?.images.find(item => item.id === selected) ?? data?.primaryImage;
  const url = image ? imageUrl(image.url) : null;
  const names = data?.artist.map(item => item.name).join(', ') || 'Unknown artist';
  return <main className="min-h-screen bg-stone-50 px-6 py-10 text-stone-900"><div className="mx-auto max-w-5xl">
    <SiteHeader currentPath={`/artworks/${id}`} />
    <div className="mt-10"><Link href={backHref} className="underline">Back to artworks</Link></div>
    {state === 'loading' && <p role="status" className="mt-8">Loading artwork…</p>}
    {state === 'missing' && <p className="mt-8">Artwork unavailable.</p>}
    {state === 'error' && <div className="mt-8" role="alert">Unable to load artwork. <button className="underline" onClick={() => setRetry(value => value + 1)}>Retry</button></div>}
    {state === 'ready' && data?.id === id && <article className="mt-8 grid gap-8 md:grid-cols-2"><div>
      {url && !failed ? <Image src={url} alt={image?.altText?.trim() || `${data.title} by ${names}`} width={1000} height={800} unoptimized onError={() => setFailed(true)} className="w-full rounded-xl object-contain" /> : <div className="p-12 bg-stone-200" role="img" aria-label="Artwork image unavailable">Artwork image unavailable</div>}
      {data.images.length > 1 && <div className="mt-3 flex flex-wrap gap-2">{data.images.map((item, index) => <button key={item.id} aria-label={`Show image ${index + 1}`} aria-pressed={item.id === selected} onClick={() => { setSelected(item.id); setFailed(false); }} className="rounded border px-3 py-2">{index + 1}</button>)}</div>}
    </div><div><h1 className="text-3xl font-semibold">{data.title}</h1><p className="mt-2">{names}</p><p className="mt-4 text-xl">{formatArtworkPrice(data.price)}</p>
      <dl className="mt-6 space-y-3">{data.yearMade !== null && <div><dt>Year</dt><dd>{data.yearMade}</dd></div>}{data.artworkType.length > 0 && <div><dt>Type</dt><dd>{data.artworkType.map(x => x.name).join(', ')}</dd></div>}{data.material.length > 0 && <div><dt>Materials</dt><dd>{data.material.map(x => x.name).join(', ')}</dd></div>}{(['width', 'height', 'depth'] as const).map(key => data[key] !== null && <div key={key}><dt className="capitalize">{key}</dt><dd>{data[key]} cm</dd></div>)}</dl>
      {data.details?.description && <p className="mt-6 whitespace-pre-wrap">{data.details.description}</p>}
    </div></article>}
  </div></main>;
}
