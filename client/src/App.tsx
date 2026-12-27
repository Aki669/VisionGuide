import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useLocation } from 'react-router';
import { api, getSession, setSession } from './api';
import { useMouseReader } from './mouseReader';
import { getPageText } from './pageText';
import { speak, stopSpeaking } from './speech';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Places } from './pages/Places';
import { PlaceDetail } from './pages/PlaceDetail';
import { Stops } from './pages/Stops';
import { Hazards } from './pages/Hazards';
import { RoutePlanner } from './pages/RoutePlanner';

const links = [
  { to: '/places', label: 'Places' },
  { to: '/stops', label: 'Stops' },
  { to: '/route', label: 'Plan a route' },
  { to: '/hazards', label: 'Hazards' },
];

const KEY_HELP = 'Press R to read this page. Press S to stop reading. Rest the mouse on something to hear it.';

function getPageName(pathname: string) {
  if (pathname === '/') return 'Home page';
  if (pathname === '/login') return 'Log in';
  if (pathname.startsWith('/places/')) return 'Place details';
  return links.find((link) => link.to === pathname)?.label ?? 'Page not found';
}

export function App() {
  const [user, setUser] = useState(getSession()?.user ?? null);
  const main = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useMouseReader();

  // When the page changes, move the focus so a screen reader starts at the new content.
  useEffect(() => {
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
    speak(`${getPageName(pathname)}. ${KEY_HELP}`);
  }, [pathname]);

  // R reads the page and S stops, except while the user is typing or the review box is open.
  useEffect(() => {
    function handleKey(event: KeyboardEvent) {
      const typing = (event.target as Element).closest('input, textarea, select');
      const boxOpen = document.querySelector('dialog[open]');
      if (typing || boxOpen || event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === 'r' && main.current) {
        // Most pages mark their important text. On the others, such as Home, we read everything.
        const important = main.current.querySelector<HTMLElement>('[data-read-on-r]');
        speak(important?.dataset.readOnR ?? getPageText(main.current));
      }
      if (key === 's') stopSpeaking();
    }
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, []);

  async function logout() {
    await api('/auth/logout', 'POST').catch(() => {});
    setSession(null);
    setUser(null);
  }

  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-4">
          <Link to="/" className="mr-auto text-2xl font-bold">Vision Guide</Link>
          <nav aria-label="Main" className="flex flex-wrap gap-x-5 gap-y-1">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `py-1 underline-offset-8 hover:underline ${isActive ? 'text-sun underline' : ''}`}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          {user ? (
            <button className="cursor-pointer py-1 hover:underline" onClick={logout}>Log out {user.name}</button>
          ) : (
            <Link to="/login" className="py-1 hover:underline">Log in</Link>
          )}
        </div>
        <p className="mx-auto max-w-6xl px-4 pb-3 text-base">{KEY_HELP}</p>
      </header>

      <main id="main" ref={main} tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 outline-none">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login onLogin={setUser} />} />
          <Route path="/places" element={<Places />} />
          <Route path="/places/:id" element={<PlaceDetail user={user} />} />
          <Route path="/stops" element={<Stops user={user} />} />
          <Route path="/route" element={<RoutePlanner />} />
          <Route path="/hazards" element={<Hazards user={user} />} />
          <Route path="*" element={<h1>Page not found</h1>} />
        </Routes>
      </main>
    </>
  );
}
