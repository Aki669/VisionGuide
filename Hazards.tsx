import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { api } from '../api';
import { getMyLocation } from '../location';
import { DictateButton } from '../components/DictateButton';
import { LocationInput, MY_LOCATION } from '../components/LocationInput';
import { MapView } from '../components/MapView';
import { ReadAloudButton } from '../components/ReadAloudButton';
import type { Hazard, Stop, User } from '../types';

export function Hazards({ user }: { user: User | null }) {
  const [hazards, setHazards] = useState<Hazard[]>([]);
  const [stops, setStops] = useState<Stop[]>([]);
  const [description, setDescription] = useState('');
  const [where, setWhere] = useState('me');
  const [message, setMessage] = useState('');

  function load() {
    return api<Hazard[]>('/hazards').then(setHazards).catch((err) => setMessage(err.message));
  }
  useEffect(() => {
    load();
    api<Stop[]>('/stops').then(setStops).catch(() => {});
  }, []);

  async function submit(event: FormEvent) {
    event.preventDefault();
    try {
      const point = where === 'me' ? await getMyLocation() : stops.find((s) => s.id === Number(where))!;
      await api('/hazards', 'POST', { description, lat: point.lat, lng: point.lng });
      setDescription('');
      setMessage('Thank you, the hazard is on the map.');
      await load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  async function remove(id: number) {
    try {
      await api(`/hazards/${id}`, 'DELETE');
      setMessage('Hazard removed.');
      await load();
    } catch (err) {
      setMessage((err as Error).message);
    }
  }

  return (
    <>
      <h1>Hazards</h1>
      <p role="status" className="font-bold">{message}</p>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <section>
            <h2>Report a hazard</h2>
            {user ? (
              <form onSubmit={submit} className="mt-4 grid gap-4">
                <div>
                  <label htmlFor="description">What is the problem?</label>
                  <textarea id="description" required maxLength={300} value={description} onChange={(e) => setDescription(e.target.value)} />
                  <DictateButton onText={setDescription} />
                </div>
                <LocationInput id="where" label="Hazard location" value={where} onChange={setWhere}
                  options={[MY_LOCATION, ...stops.map((s) => ({ value: String(s.id), label: `${s.name} stop` }))]} />
                <button className="button">Report hazard</button>
              </form>
            ) : (
              <p className="mt-2"><Link to="/login" className="font-bold underline">Log in</Link> to report a hazard.</p>
            )}
          </section>
          <section className="mt-10">
            <h2 className="mb-3">Reported hazards</h2>
            <ReadAloudButton readOnR label="Read hazards aloud"
              text={`${hazards.length} reported hazards. ${hazards.map((h) => h.description).join(' Next: ')}`} />
            <ul>
              {hazards.map((hazard) => (
                <li key={hazard.id} className="row">
                  <p>{hazard.description}</p>
                  <p className="text-base">{hazard.author ? `Reported by ${hazard.author}` : 'Sample hazard'}</p>
                  {user && hazard.user_id === user.id && (
                    <button className="button-light mt-2" onClick={() => remove(hazard.id)}>Remove, it is fixed</button>
                  )}
                </li>
              ))}
            </ul>
          </section>
        </div>
        <MapView pins={hazards.map((h) => ({ id: `h${h.id}`, lat: h.lat, lng: h.lng, letter: '!', color: '#b3261e', label: h.description }))} />
      </div>
    </>
  );
}
