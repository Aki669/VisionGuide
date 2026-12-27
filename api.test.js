import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';

process.env.DB_FILE = ':memory:'; // tests use a temporary database
const { app } = await import('../src/app.js');
const { distanceToPath, pointBeforeEnd } = await import('../src/geo.js');
const { findDirectLines, suggestTransport } = await import('../src/transport.js');
const { describeStep } = await import('../src/routes/route.js');

let server, base, token;

async function call(method, path, body, auth = token) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(auth && { Authorization: `Bearer ${auth}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: res.status, data: res.status === 204 ? null : await res.json() };
}

before(async () => {
  server = app.listen(0);
  await new Promise((done) => server.once('listening', done));
  base = `http://localhost:${server.address().port}/api`;
  token = (await call('POST', '/auth/register', { name: 'tester', password: 'test-only-pass' })).data.token;
});
after(() => server.close());

test('login works only with the right password', async () => {
  assert.equal((await call('POST', '/auth/login', { name: 'tester', password: 'test-only-pass' })).status, 200);
  assert.equal((await call('POST', '/auth/login', { name: 'tester', password: 'wrong-password' })).status, 401);
});

test('a review needs a login and changes the average rating', async () => {
  const review = { rating: 1, easy_entrance: true, helpful_staff: false, easy_inside: false, comment: 'Test' };
  assert.equal((await call('POST', '/places/5/reviews', review, null)).status, 401);
  assert.equal((await call('POST', '/places/5/reviews', { ...review, rating: 9 })).status, 400);
  assert.equal((await call('POST', '/places/5/reviews', { ...review, easy_inside: null })).status, 400);
  assert.equal((await call('POST', '/places/5/reviews', review)).status, 201);
  const { data } = await call('GET', '/places/5');
  assert.equal(data.rating, 3); // the sample review gave 5, ours gave 1
  assert.equal(data.reviews[0].author, 'tester');
});

test('a stop description can be updated', async () => {
  assert.equal((await call('PUT', '/stops/3', { description: 'Shelter on the left' })).status, 200);
  const { data } = await call('GET', '/stops');
  assert.equal(data.find((s) => s.id === 3).description, 'Shelter on the left');
});

test('users can remove only their own hazards', async () => {
  assert.equal((await call('POST', '/hazards', { description: 'Hole' })).status, 400);
  assert.equal((await call('POST', '/hazards', { description: 'Hole', lat: 43.86, lng: 18.43 })).status, 201);
  const mine = (await call('GET', '/hazards')).data[0];
  assert.equal((await call('DELETE', '/hazards/1')).status, 404); // a sample hazard
  assert.equal((await call('DELETE', `/hazards/${mine.id}`)).status, 204);
});

test('route needs a start and a destination', async () => {
  assert.equal((await call('GET', '/route?from=43.8,18.4')).status, 400);
});

test('distance and step sentences are correct', () => {
  const path = [{ lat: 43.86, lng: 18.42 }, { lat: 43.86, lng: 18.44 }];
  const distance = distanceToPath({ lat: 43.861, lng: 18.43 }, path);
  assert.ok(Math.abs(distance - 111) < 1);
  const step = { maneuver: { type: 'turn', modifier: 'left' }, name: 'Ferhadija', distance: 80.4 };
  assert.equal(describeStep(step), 'Turn left, then walk on Ferhadija for 80 metres.');
});

test('direct lines go in the right direction', () => {
  const ilidza = { lat: 43.8303, lng: 18.3105 };
  const sebilj = { lat: 43.85972, lng: 18.43122 };
  const line = (a, b) => ({ type: 'Tram', number: '3', stops: [a, b].map((p) => ({ name: 'Stop', ...p })) });
  assert.equal(findDirectLines(ilidza, sebilj, [line(ilidza, sebilj)]).length, 1);
  assert.equal(findDirectLines(ilidza, sebilj, [line(sebilj, ilidza)]).length, 0);
});

test('someone outside the city continues from the main bus station', () => {
  const zenica = { lat: 44.2034, lng: 17.9077 };
  const { outsideCity, options } = suggestTransport(zenica, { lat: 43.85972, lng: 18.43122 });
  assert.equal(outsideCity, true);
  assert.equal(options[0].number, '1');
});

test('places are sorted from the best rating to the lowest', async () => {
  const ratings = (await call('GET', '/places')).data.map((place) => place.rating ?? 0);
  assert.deepEqual(ratings, ratings.toSorted((a, b) => b - a));
});

test('the demo bus stops shortly before the destination', () => {
  const path = [0, 1, 2, 3, 4, 5].map((i) => ({ lat: 43.86 + i * 0.001, lng: 18.42 })); // about 111 metres apart
  assert.equal(pointBeforeEnd(path, 300), path[2]);
  assert.equal(pointBeforeEnd(path, 9999), path[0]);
});
