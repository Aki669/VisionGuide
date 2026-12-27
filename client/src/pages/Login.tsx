import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { api, setSession } from '../api';
import type { User } from '../types';

export function Login({ onLogin }: { onLogin: (user: User) => void }) {
  const [isNew, setIsNew] = useState(false);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const path = isNew ? '/auth/register' : '/auth/login';
      const session = await api<{ token: string; user: User }>(path, 'POST', { name, password });
      setSession(session);
      onLogin(session.user);
      navigate('/');
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form onSubmit={submit} className="grid max-w-md gap-4">
      <h1>{isNew ? 'Create an account' : 'Log in'}</h1>
      <div>
        <label htmlFor="name">Name</label>
        <input id="name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="username" required />
      </div>
      <div>
        <label htmlFor="password">Password{isNew && ', at least 8 characters'}</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete={isNew ? 'new-password' : 'current-password'} required />
      </div>
      <p role="alert" className="font-bold text-red-800">{error}</p>
      <button className="button">{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" className="button-light" onClick={() => setIsNew(!isNew)}>
        {isNew ? 'I already have an account' : 'I need an account'}
      </button>
    </form>
  );
}
