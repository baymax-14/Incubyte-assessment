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
    <div className="grid min-h-dvh bg-paper lg:grid-cols-[1.1fr_1fr]">
      <section className="on-dark relative isolate hidden overflow-hidden bg-night p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <img
          src="https://images.unsplash.com/photo-1540039155733-5bb30b53aa14?auto=format&fit=crop&w=1600&q=70"
          alt=""
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-60"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-night via-night/40 to-night/10" />
        <div className="flex items-center gap-2">
          <Logo />
          <span className="headline text-2xl">Stub</span>
        </div>
        <div>
          <h1 className="headline max-w-xl text-7xl text-balance xl:text-8xl">Your next night out starts here</h1>
          <p className="mt-4 max-w-sm text-night-muted">Concerts, conferences, matches and plays. Find one, pick your tickets, done.</p>
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <Logo />
            <span className="headline text-2xl">Stub</span>
          </div>
          <h2 className="headline text-5xl">{isLogin ? 'Welcome back' : 'Create your account'}</h2>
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
            <button type="submit" className="btn-primary mt-2 py-3" disabled={busy}>
              {busy ? 'Please wait…' : isLogin ? 'Log in' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-sm text-muted">
            {isLogin ? 'New here? ' : 'Already have an account? '}
            <Link to={isLogin ? '/register' : '/login'} className="font-semibold text-ink underline underline-offset-4">
              {isLogin ? 'Create an account' : 'Log in'}
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
