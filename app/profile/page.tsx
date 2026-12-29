import { cookies } from 'next/headers';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { SiteHeader } from '../../components/SiteHeader';
import { ProfilePhoto } from '../../components/auth/ProfilePhoto';
import { authCookies, verifyAccess } from '../../lib/auth/serverSession';

export default async function ProfilePage() {
  const session = await verifyAccess(authCookies((await cookies()).toString()));
  if (session.state === 'anonymous') redirect('/login?next=%2Fprofile');
  if (session.state === 'error') {
    return <main className="p-8" role="status">Unable to check your session. <a className="underline" href="/profile">Retry</a></main>;
  }

  const { user } = session;
  return (
    <main className="min-h-screen bg-stone-50 px-6 py-10 text-stone-900">
      <div className="mx-auto max-w-5xl">
        <SiteHeader currentPath="/profile" />
        <section className="mt-16 max-w-xl">
          <h1 className="text-4xl font-semibold">My profile</h1>
          <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-6">
            <ProfilePhoto url={user.avatarUrl} name={user.displayName || user.email} />
            <dl className="mt-6 space-y-5">
              <div><dt className="text-sm text-stone-500">Display name</dt><dd className="mt-1 font-medium">{user.displayName || 'No display name'}</dd></div>
              <div><dt className="text-sm text-stone-500">Email</dt><dd className="mt-1 break-all">{user.email}</dd></div>
            </dl>
          </div>
          <Link className="mt-8 inline-block underline underline-offset-4" href="/artworks">Browse art</Link>
        </section>
      </div>
    </main>
  );
}
