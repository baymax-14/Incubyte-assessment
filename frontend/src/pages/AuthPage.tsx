import { useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useAuth } from '../lib/auth';
import { Logo } from '../components/Layout';
import { Notice } from '../components/Notice';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const isLogin = mode === 'login';

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get('email'));
    const password = String(form.get('password'));
    setBusy(true);
    setError(null);
    try {
      if (isLogin) await login(email, password);
      else await register(String(form.get('name')), email, password);
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden overflow-hidden bg-ink p-12 text-paper lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-2 text-lg font-extrabold">
          <Logo /> Stub
        </div>
        <h1 className="max-w-lg text-6xl leading-[0.95] font-extrabold tracking-tight text-balance xl:text-7xl">
          Your seat is <span className="text-accent">waiting.</span>
        </h1>
        <p className="max-w-sm text-paper/60">Concerts, conferences, matches and plays. Find one, pick your tickets, done.</p>
        <div aria-hidden className="pointer-events-none absolute -right-16 top-24 flex rotate-[-8deg] flex-col gap-4 opacity-90">
          {['CONCERT', 'SPORTS', 'THEATRE'].map((t, i) => (
            <div key={t} className="flex h-20 w-72 overflow-hidden rounded-xl bg-paper text-ink" style={{ marginLeft: i * 36 }}>
              <div className="flex flex-1 items-center px-5 font-mono text-sm tracking-[0.3em]">{t}</div>
              <div className="perforation w-3" />
              <div className="flex w-20 items-center justify-center bg-accent font-extrabold text-white">ADMIT</div>
            </div>
          ))}
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 text-lg font-extrabold lg:hidden">
            <Logo /> Stub
          </div>
          <h2 className="text-3xl font-extrabold tracking-tight">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
          <p className="mt-1 text-sm text-muted">
            {isLogin ? 'Log in to book tickets.' : 'It takes ten seconds.'}
          </p>

          <form onSubmit={submit} className="mt-8 grid gap-4">
            {!isLogin && (
              <div>
                <label htmlFor="name" className="label">Name</label>
                <input id="name" name="name" required autoComplete="name" className="field" />
              </div>
            )}
            <div>
              <label htmlFor="email" className="label">Email</label>
              <input id="email" name="email" type="email" required autoComplete="email" className="field" />
            </div>
            <div>
              <label htmlFor="password" className="label">Password</label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={isLogin ? undefined : 8}
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                className="field"
              />
              {!isLogin && <p className="mt-1 text-xs text-muted">At least 8 characters.</p>}
            </div>
            {error && <Notice>{error}</Notice>}
            <button type="submit" className="btn-accent mt-2 py-2.5" disabled={busy}>
              {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-sm text-muted">
            {isLogin ? 'New here? ' : 'Already have an account? '}
            <Link to={isLogin ? '/register' : '/login'} className="font-semibold text-ink underline underline-offset-4 hover:text-accent">
              {isLogin ? 'Create an account' : 'Log in'}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
