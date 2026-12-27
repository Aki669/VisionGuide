import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useSearchParams } from 'react-router';
import { api } from '../api';
import { getMyLocation } from '../location';
import { DemoBusTrip } from '../components/DemoBusTrip';
import { LocationInput, MY_LOCATION } from '../components/LocationInput';
import { MapView, type MapPin } from '../components/MapView';
import { ReadAloudButton } from '../components/ReadAloudButton';
import { speak, stopSpeaking } from '../speech';
import { StepList, stepsText } from '../components/StepList';
import { TransportOptions } from '../components/TransportOptions';
import type { LineStop, Place, Point, Stop, WalkingRoute } from '../types';

type Option = Point & { value: string; label: string };

function formatDistance(metres: number) {
  return metres < 1000 ? `${metres} metres` : `${(metres / 1000).toFixed(1)} kilometres`;
}

function formatTime(minutes: number) {
  return minutes < 60 ? `${minutes} minutes` : `${Math.floor(minutes / 60)} h ${minutes % 60} min`;
}

export function RoutePlanner() {
  const [params] = useSearchParams(); // a place page links here with ?to=place-3
  const [places, setPlaces] = useState<Option[]>([]);
  const [stops, setStops] = useState<Option[]>([]);
  const [from, setFrom] = useState('me');
  const [to, setTo] = useState(params.get('to') ?? '');
  const [route, setRoute] = useState<WalkingRoute | null>(null);
  const [showSteps, setShowSteps] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    Promise.all([api<Place[]>('/places'), api<Stop[]>('/stops')])
      .then(([placeList, stopList]) => {
        placeList.sort((a, b) => a.name.localeCompare(b.name));
        setPlaces(placeList.map((p) => ({ value: `place-${p.id}`, label: p.name, lat: p.lat, lng: p.lng })));
        setStops(stopList.map((s) => ({ value: `stop-${s.id}`, label: `${s.name} stop`, lat: s.lat, lng: s.lng })));
      })
      .catch((err) => setMessage(err.message));
  }, []);

  // Returns the coordinates for a choice in one of the two lists.
  async function findPoint(value: string): Promise<Point> {
    if (value === 'me') return getMyLocation();
    return [...places, ...stops].find((option) => option.value === value)!;
  }

  async function showRoute(getEnd: () => Promise<Point>, endName: string) {
    stopSpeaking();
    setRoute(null);
    setMessage('Finding your route');
    try {
      const [start, end] = [await findPoint(from), await getEnd()];
      const result = await api<WalkingRoute>(`/route?from=${start.lat},${start.lng}&to=${end.lat},${end.lng}`);
      const walk = `${endName} is ${formatDistance(result.metres)} away on foot, about ${formatTime(result.minutes)}.`;
      setRoute(result);
      setShowSteps(result.transport === null);
      setMessage(result.transport ? `${walk} That is a long walk, so we suggest public transport.` : walk);
    } catch (err) {
      setMessage((err as Error).message);
      speak((err as Error).message);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    const name = [...places, ...stops].find((option) => option.value === to)?.label ?? 'Your destination';
    showRoute(() => findPoint(to), name);
  }

  function walkToStop(stop: LineStop) {
    showRoute(async () => stop, `The ${stop.name} stop`);
  }

  const path = useMemo(() => route?.steps.flatMap((s) => s.path) ?? [], [route]);
  const pins: MapPin[] = (route?.steps ?? []).flatMap((step) => [
    ...step.stops.map((s) => ({ id: `s${s.id}`, lat: s.lat, lng: s.lng, letter: 'S', color: '#0b6b57', label: s.name })),
    ...step.hazards.map((h) => ({ id: `h${h.id}`, lat: h.lat, lng: h.lng, letter: '!', color: '#b3261e', label: h.description })),
  ]);
  if (route?.demoBus) {
    pins.push({ id: 'exit', ...route.demoBus.exit, letter: '15', color: '#6b3fa0', label: `${route.demoBus.exit.name}, not a real stop` });
  }
  if (path.length > 0) {
    pins.push({ id: 'start', ...path[0], letter: 'A', color: '#1d6fe0', label: 'Start' });
    pins.push({ id: 'end', ...path[path.length - 1], letter: 'B', color: '#1d6fe0', label: 'Destination' });
  }

  const locations = [...places, ...stops];

  return (
    <>
      <h1>Plan a route</h1>
      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <form onSubmit={submit} className="grid gap-4">
            <LocationInput id="from" label="Starting from" value={from} onChange={setFrom} options={[MY_LOCATION, ...locations]} />
            <LocationInput id="to" label="Going to" value={to} onChange={setTo} options={locations} />
            <button className="button">Find the way</button>
          </form>

          <p role="status" className="my-5 text-xl font-bold">{message}</p>

          {route?.demoBus && <DemoBusTrip bus={route.demoBus} summary={message} />}

          {route?.transport && (
            <>
              <TransportOptions transport={route.transport} onWalkToStop={walkToStop} />
              <button type="button" className="button-light mt-4" aria-expanded={showSteps} onClick={() => setShowSteps(!showSteps)}>
                {showSteps ? 'Hide walking steps' : 'Show walking steps anyway'}
              </button>
            </>
          )}

          {route && showSteps && (
            <>
              {route.demoBus && <h2 className="mt-6 mb-3">Walk the whole way</h2>}
              <ReadAloudButton readOnR={route.demoBus === null} text={`${message} ${stepsText(route.steps)}`} label="Read route aloud"
                autoStart={route.demoBus === null} />
              <StepList steps={route.steps} />
              <p className="mt-4 text-base">Directions and hazard reports can be wrong or out of date. Always use your cane, guide dog or usual aids.</p>
            </>
          )}
        </div>
        <MapView pins={pins} path={path} />
      </div>
    </>
  );
}
