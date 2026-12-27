import { db } from './db.js';
import { distanceToPath } from './geo.js';

const WALK_TO_STOP_METRES = 800; // how far we ask someone to walk to or from a stop
const OUTSIDE_CITY_METRES = 3000; // no stop within this distance means you are not in the city
const BUS_STATION = { lat: 43.85868, lng: 18.397 }; // Autobuska stanica Sarajevo

const distance = (a, b) => Math.round(distanceToPath(a, [b]));

// Returns every line in one direction, with its stops in order.
function getLines() {
  const lines = db.prepare('SELECT * FROM lines').all();
  const getStops = db.prepare('SELECT name, lat, lng FROM line_stops WHERE line_id = ? ORDER BY position');
  return lines.map((line) => ({ ...line, stops: getStops.all(line.id) }));
}

// Finds the stop closest to a point and remembers its position on the line.
function closestStop(stops, point) {
  return stops
    .map((stop, position) => ({ ...stop, position, metres: distance(point, stop) }))
    .reduce((best, stop) => (stop.metres < best.metres ? stop : best));
}

// Finds lines that go from near the start to near the destination without changing.
export function findDirectLines(from, to, lines = getLines()) {
  const found = [];
  for (const line of lines) {
    const board = closestStop(line.stops, from);
    const leave = closestStop(line.stops, to);
    const closeEnough = board.metres <= WALK_TO_STOP_METRES && leave.metres <= WALK_TO_STOP_METRES;

    // The line must reach our destination after the stop where we get on.
    if (closeEnough && board.position < leave.position) {
      found.push({
        type: line.type,
        number: line.number,
        towards: line.stops.at(-1).name,
        board,
        leave,
        stopCount: leave.position - board.position,
      });
    }
  }
  // The least walking comes first.
  const walking = (option) => option.board.metres + option.leave.metres;
  return found.sort((a, b) => walking(a) - walking(b)).slice(0, 4);
}

// Chooses what to suggest for a long trip.
export function suggestTransport(from, to) {
  const lines = getLines();
  const nearestStop = Math.min(...lines.map((line) => closestStop(line.stops, from).metres));
  const outsideCity = nearestStop > OUTSIDE_CITY_METRES;

  // Someone outside the city first travels to the main bus station and continues from there.
  return {
    outsideCity,
    options: findDirectLines(outsideCity ? BUS_STATION : from, to, lines),
  };
}
