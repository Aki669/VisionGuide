import { Router } from 'express';
import { db } from '../db.js';
import { distanceToPath, pointBeforeEnd } from '../geo.js';
import { suggestTransport } from '../transport.js';

export const routeRouter = Router();

const ROUTING_URL = 'https://routing.openstreetmap.de/routed-foot/route/v1/foot';
const NEARBY_METRES = 40;
const DEMO_BUS_METRES = 600; // for shorter walks a bus makes no sense
const LONG_WALK_METRES = 1500; // above this we suggest public transport

// Turns one step from the routing service into a simple sentence.
export function describeStep(step) {
  const { type, modifier } = step.maneuver;
  const street = step.name ? ` on ${step.name}` : '';
  const distance = `${Math.round(step.distance)} metres`;

  if (type === 'arrive') return 'You have arrived.';
  if (type === 'depart') return `Start walking${street} for ${distance}.`;
  if (!modifier || modifier === 'straight') return `Continue straight${street} for ${distance}.`;
  if (modifier === 'uturn') return `Turn around and walk${street} for ${distance}.`;
  return `Turn ${modifier}, then walk${street} for ${distance}.`;
}

// Adds each stop or hazard to the step it is closest to, if it is near the route.
function attachNearby(steps, items, key) {
  for (const item of items) {
    const distances = steps.map((step) => distanceToPath(item, step.path));
    const closest = Math.min(...distances);
    if (closest <= NEARBY_METRES) steps[distances.indexOf(closest)][key].push(item);
  }
  // List them in walking order: the closest to the start of the step comes first.
  for (const step of steps) {
    const fromStart = (item) => distanceToPath(item, [step.path[0]]);
    step[key].sort((a, b) => fromStart(a) - fromStart(b));
  }
}

// Asks the routing service for a walking route and adds our stops and hazards to its steps.
async function getWalk(from, to) {
  // The routing service wants longitude first.
  const url = `${ROUTING_URL}/${from.lng},${from.lat};${to.lng},${to.lat}?steps=true&geometries=geojson&overview=false`;
  const response = await fetch(url, { signal: AbortSignal.timeout(10000) });
  const route = (await response.json()).routes?.[0];
  if (!route) return null;

  const steps = route.legs[0].steps.map((step) => ({
    text: describeStep(step),
    path: step.geometry.coordinates.map(([lng, lat]) => ({ lat, lng })),
    stops: [],
    hazards: [],
  }));
  attachNearby(steps, db.prepare('SELECT * FROM stops').all(), 'stops');
  attachNearby(steps, db.prepare('SELECT * FROM hazards').all(), 'hazards');
  return { minutes: Math.round(route.duration / 60), metres: Math.round(route.distance), steps };
}

// An imaginary bus for the demo. It stops about 300 metres before the destination, and we walk from there.
async function makeDemoBus(walk, to) {
  if (walk.metres < DEMO_BUS_METRES) return null;
  const exit = pointBeforeEnd(walk.steps.flatMap((step) => step.path), 300);
  const kilometres = walk.metres / 1000;
  return {
    name: 'Bus 27E (example)',
    leavesIn: 10,
    minutes: Math.round(2 + kilometres * 2), // about 30 km per hour
    exit: { name: 'Stop 15', ...exit },
    walk: await getWalk(exit, to),
  };
}

function readPoint(text) {
  const [lat, lng] = String(text ?? '').split(',').map(Number);
  return Number.isFinite(lat) && Number.isFinite(lng) ? { lat, lng } : null;
}

// Example: /api/route?from=43.8569,18.4207&to=43.8597,18.4312
routeRouter.get('/', async (req, res) => {
  const from = readPoint(req.query.from);
  const to = readPoint(req.query.to);
  if (!from || !to) return res.status(400).json({ error: 'Choose a start and a destination' });

  try {
    const walk = await getWalk(from, to);
    if (!walk) return res.status(404).json({ error: 'No walking route found' });

    const transport = walk.metres > LONG_WALK_METRES ? suggestTransport(from, to) : null;
    res.json({ ...walk, transport, demoBus: await makeDemoBus(walk, to) });
  } catch {
    res.status(502).json({ error: 'The directions service is not answering. Please try again.' });
  }
});
