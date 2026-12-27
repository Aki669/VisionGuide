import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { api } from '../api';
import { MapView } from '../components/MapView';
import { ReadAloudButton } from '../components/ReadAloudButton';
import { stopSpeaking } from '../speech';
import type { Place } from '../types';

const categories = ['Cafe', 'Restaurant', 'Shopping', 'Health', 'Bank and post', 'Culture', 'Landmark'];

const describeRating = (place: Place) => (place.rating ? `Rated ${place.rating} out of 5` : 'No reviews yet');

export function Places() {
  const [places, setPlaces] = useState<Place[]>([]);
  const [category, setCategory] = useState(''); // empty means all places
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api<Place[]>('/places').then(setPlaces).catch((err) => setError(err.message));
  }, []);

  // The server sends the places with the best rating first, so filtering keeps that order.
  const found = places.filter(
    (p) => (!category || p.category === category) && p.name.toLowerCase().includes(search.toLowerCase())
  );

  // The full list is long to listen to, so at first we read the categories and the five best places.
  const readAll = Boolean(category || search);
  const list = (readAll ? found : found.slice(0, 5))
    .map((p) => `${p.name}. ${category ? '' : `${p.category}. `}${describeRating(p)}.`) // no need to repeat the category
    .join(' ');
  const spoken = readAll
    ? `${category || 'Search'}: ${found.length} places, best rated first. ${list}`
    : `Choose a category: ${categories.join(', ')}. The best rated places are: ${list}`;

  return (
    <>
      <h1 className="mb-4">Places, best rated first</h1>
      <p role="alert">{error}</p>
      <div role="group" aria-label="Categories" className="mb-4 flex flex-wrap gap-3">
        {['', ...categories].map((name) => (
          <button key={name} type="button" aria-pressed={category === name}
            className={category === name ? 'button' : 'button-light'} onClick={() => { stopSpeaking(); setCategory(name); }}>
            {name || 'All places'}
          </button>
        ))}
      </div>
      {/* The key makes a new button for each category, so it starts reading again. */}
      {places.length > 0 && <ReadAloudButton key={category} autoStart readOnR text={spoken} label="Read places aloud" />}
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <section aria-label="List of places">
          <label htmlFor="search">Search by name</label>
          <input id="search" value={search} onChange={(e) => setSearch(e.target.value)} />
          <p aria-live="polite" className="mt-2">{found.length} {found.length === 1 ? 'place' : 'places'}</p>
          <ul>
            {found.map((place) => (
              <li key={place.id} className="row">
                <Link to={`/places/${place.id}`} className="text-xl font-bold underline">{place.name}</Link>
                <p>{place.category}. {describeRating(place)}</p>
              </li>
            ))}
          </ul>
        </section>
        <MapView pins={found.map((p) => ({ id: `p${p.id}`, lat: p.lat, lng: p.lng, letter: 'P', color: '#10233d', label: p.name }))} />
      </div>
    </>
  );
}
