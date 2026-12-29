import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, expect, it, vi } from 'vitest';

const redirect = vi.fn((path: string) => { throw new Error(`REDIRECT:${path}`); });
vi.mock('next/navigation', () => ({ redirect }));
vi.mock('next/headers', () => ({ cookies: async () => ({ toString: () => 'artwork_access=valid' }) }));
vi.mock('../../components/SiteHeader', () => ({ SiteHeader: () => null }));

beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_API_URL', 'http://localhost:3001/api/v1');
  vi.stubGlobal('fetch', vi.fn());
  redirect.mockClear();
});

it('shows the verified user profile with fallbacks and no shared caching', async () => {
  vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ user: { id: '1', email: 'person@example.com', displayName: null, avatarUrl: null } }), { status: 200 }));
  const { default: ProfilePage } = await import('./page');
  const html = renderToStaticMarkup(await ProfilePage());
  expect(html).toContain('person@example.com');
  expect(html).toContain('No display name');
  expect(html).toContain('No profile photo');
  expect(fetch).toHaveBeenCalledWith('http://localhost:3001/api/v1/auth/me', expect.objectContaining({ cache: 'no-store' }));
});

it('shows a display name and accessible avatar when provided', async () => {
  vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify({ user: { id: '1', email: 'person@example.com', displayName: 'Alex', avatarUrl: 'https://example.com/avatar.png' } }), { status: 200 }));
  const { default: ProfilePage } = await import('./page');
  const html = renderToStaticMarkup(await ProfilePage());
  expect(html).toContain('Alex');
  expect(html).toContain('Profile photo of Alex');
  expect(html).toContain('https://example.com/avatar.png');
});

it('redirects unauthorized direct requests', async () => {
  vi.mocked(fetch).mockResolvedValue(new Response('{}', { status: 401 }));
  const { default: ProfilePage } = await import('./page');
  await expect(ProfilePage()).rejects.toThrow('REDIRECT:/login?next=%2Fprofile');
});

it('offers a retry when the session check fails', async () => {
  vi.mocked(fetch).mockRejectedValue(new Error('offline'));
  const { default: ProfilePage } = await import('./page');
  const html = renderToStaticMarkup(await ProfilePage());
  expect(html).toContain('Unable to check your session');
  expect(html).toContain('href="/profile"');
});
