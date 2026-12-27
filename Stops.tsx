import { useEffect, useState, type FormEvent } from 'react';
import { api } from '../api';
import { MapView } from '../components/MapView';
import { ReadAloudButton } from '../components/ReadAloudButton';
import type { Stop, User } from '../types';

export function Stops({ user }: { user: User | null }) {
  const [stops, setStops] = useState<Stop[]>([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Stop | null>(null);
  const [message, setMessage] = useState('');

  function load() {
    return api<Stop[]>('/stops').then(setStops).catch((err) => setMessage(err.message));
  }
  useEffect(() => { load(); }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (!editing) return;
    try {
      await api(`/stops/${editing.id}`, 'PUT', { description: editing.description });
      setMessage(`Description of ${editing.name} saved.`);
      setEditing(null);
      await load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  const found = stops.filter((s) => `${s.name} ${s.lines}`.toLowerCase().includes(search.toLowerCase()));

  const spoken = `${found.length} stops. ${found.map((s) => `${s.name}. ${s.lines}. ${s.description}`).join(' ')}`;

  return (
    <>
      <h1 className="mb-4">Tram, trolleybus and bus stops</h1>
      {stops.length > 0 && <ReadAloudButton readOnR text={spoken} label="Read stops aloud" />}
      <p role="status" className="font-bold">{message}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <section aria-label="List of stops">
          <label htmlFor="search">Search by stop or line, for example 31E</label>
          <input id="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          <p aria-live="polite" className="mt-2">{found.length} stops</p>
          <ul>
            {found.map((stop) => (
              <li key={stop.id} className="row">
                <h2 className="text-xl">{stop.name}</h2>
                <p>{stop.lines}</p>
                {editing?.id === stop.id ? (
                  <form onSubmit={save} className="mt-2 grid gap-3">
                    <label htmlFor="description">What is this stop like?</label>
                    <textarea id="description" autoFocus required maxLength={300} value={editing.description}
                      onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
                    <button className="button">Save description</button>
                  </form>
                ) : (
                  <>
                    <p>{stop.description || 'No description yet.'}</p>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <ReadAloudButton text={`${stop.name}. ${stop.lines}. ${stop.description}`} label={`Read ${stop.name} aloud`} />
                      {user && (
                        <button className="button-light" onClick={() => setEditing(stop)}>
                          Edit<span className="sr-only"> {stop.name}</span>
                        </button>
                      )}
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </section>
        <MapView pins={found.map((s) => ({ id: `s${s.id}`, lat: s.lat, lng: s.lng, letter: 'S', color: '#0b6b57', label: `${s.name}. ${s.lines}` }))} />
      </div>
    </>
  );
}
