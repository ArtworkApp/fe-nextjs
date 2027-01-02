import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { ArtworkDetail } from './ArtworkDetail';

const artwork = { id: '9', title: 'Work', artist: [{ name: 'Alex' }], price: 12.5, currency: 'EUR', yearMade: 2020, width: 10, height: null, depth: null, artworkType: [{ name: 'Painting' }], material: [{ name: 'Oil' }], details: { description: 'A work' }, primaryImage: { id: '2', url: '/two', altText: null }, images: [{ id: '1', url: '/one', altText: 'First' }, { id: '2', url: '/two', altText: 'Second' }] };
vi.mock('../SiteHeader', () => ({ SiteHeader: () => null }));
it('shows detail and selects images', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(artwork), { status: 200 })));
  render(<ArtworkDetail id="9" />);
  expect(await screen.findByRole('heading', { name: 'Work' })).toBeInTheDocument();
  expect(screen.getByText('A work')).toBeInTheDocument();
  expect(screen.getByText('$12.50')).toBeInTheDocument();
  expect(screen.getByText('10 cm')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Show image 1' }));
  expect(screen.getByRole('img', { name: 'First' })).toBeInTheDocument();
});
it('distinguishes not found from errors and retries', async () => {
  const fetchMock = vi.fn().mockResolvedValueOnce(new Response('', { status: 503 })).mockResolvedValueOnce(new Response('', { status: 404 }));
  vi.stubGlobal('fetch', fetchMock);
  render(<ArtworkDetail id="9" />);
  fireEvent.click(await screen.findByRole('button', { name: 'Retry' }));
  await waitFor(() => expect(screen.getByText('Artwork unavailable.')).toBeInTheDocument());
});

it('preserves validated catalog query in back link href', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(artwork), { status: 200 })));
  window.history.replaceState({}, '', '/artworks/9?from=artistId%3D2%26sort%3Dprice_asc%26materialIds%3Dabc%2C5');
  render(<ArtworkDetail id="9" />);
  expect(await screen.findByRole('heading', { name: 'Work' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Back to artworks' }))
    .toHaveAttribute('href', '/artworks?artistId=2&materialIds=5&sort=price_asc');
});
