'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    api('/api/auth/me')
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setReady(true));
  }, [pathname]);

  async function logout() {
    await api('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.push('/');
    router.refresh();
  }

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link href="/" className="brand">
          Kitaab<span>Ghar</span>
        </Link>
        <nav className="nav-links">
          <Link href="/books">Browse</Link>
          {ready && user && (
            <>
              <Link href="/books/new">Sell Book</Link>
              <Link href="/dashboard">Dashboard</Link>
              <button className="btn btn-ghost btn-sm" style={{ color: '#fff', borderColor: 'rgba(255,255,255,0.3)' }} onClick={logout}>
                Logout
              </button>
            </>
          )}
          {ready && !user && (
            <>
              <Link href="/login">Login</Link>
              <Link href="/signup" className="btn btn-gold btn-sm">Join Now</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
