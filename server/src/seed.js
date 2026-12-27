import { readFileSync } from 'node:fs';

// Starting data. Places, stops, lines and access details come from OpenStreetMap (December 2026).
// The reviews and hazards are made-up samples and are labelled that way in the app.

// name, category, wheelchair access, position. You can add your own places here.
const places = [
  ['Vijećnica (City Hall)', 'Landmark', 'no', 43.85917, 18.43338],
  ['Sarajevo City Center', 'Shopping', 'yes', 43.85538, 18.40811],
  ['Historical Museum', 'Culture', 'yes', 43.85497, 18.40087],
  ['National Museum', 'Culture', 'no', 43.85448, 18.40271],
  ['War Childhood Museum', 'Culture', 'yes', 43.86195, 18.42854],
  ['National Theatre', 'Culture', 'limited', 43.85687, 18.42073],
  ['Youth Theatre', 'Culture', 'yes', 43.85799, 18.42099],
  ['Apoteka Baščaršija', 'Health', 'yes', 43.85837, 18.43072],
  ['Klopa', 'Restaurant', 'yes', 43.85915, 18.42521],
  ['Sebilj, Baščaršija', 'Landmark', 'unknown', 43.85972, 18.43122],
  ['Vatra', 'Cafe', 'limited', 43.8586, 18.42227],
  ['Spazio', 'Cafe', 'limited', 43.85748, 18.41722],
  ['Kawa', 'Cafe', 'limited', 43.86016, 18.42303],
  ['Slastičarna Badem', 'Cafe', 'limited', 43.85937, 18.42783],
  ['Kastel', 'Restaurant', 'yes', 43.85862, 18.42875],
  ['Ćevabdžinica Nune', 'Restaurant', 'yes', 43.85844, 18.42325],
  ['Inat kuća', 'Restaurant', 'limited', 43.85856, 18.43425],
  ['Alta Shopping Center', 'Shopping', 'yes', 43.85641, 18.40591],
  ['ARIA Mall', 'Shopping', 'yes', 43.85834, 18.41653],
  ['Konzum supermarket', 'Shopping', 'yes', 43.85847, 18.40349],
  ['Eye Clinic (Očna klinika)', 'Health', 'unknown', 43.86626, 18.41518],
  ['Emergency Clinic (Klinika urgentne medicine)', 'Health', 'yes', 43.8698, 18.41388],
  ['General Hospital (Opća bolnica)', 'Health', 'unknown', 43.85856, 18.40745],
  ['Dežurna apoteka Marijin Dvor (pharmacy)', 'Health', 'yes', 43.85634, 18.40857],
  ['Pošta Obala (post office)', 'Bank and post', 'yes', 43.85692, 18.41978],
  ['Intesa Sanpaolo bank', 'Bank and post', 'yes', 43.85703, 18.42165],
  ['NLB Banka', 'Bank and post', 'yes', 43.85982, 18.41435],
  ['Sacred Heart Cathedral', 'Landmark', 'no', 43.85942, 18.42536],
];

// name, position, lines that stop there, description
const stops = [
  ['Baščaršija', 43.86005, 18.43133, 'Tram 1, 2, 3, 5. Bus 31E', 'Shelter and bench. Not wheelchair accessible.'],
  ['Vijećnica', 43.85885, 18.4335, 'Tram 1, 2, 3, 5', 'Shelter, but no bench.'],
  ['Vijećnica Terminal', 43.85958, 18.43326, 'Bus 31E, 200E', 'Shelter and bench. Wheelchair accessible.'],
  ['Latinska ćuprija', 43.85778, 18.42866, 'Tram 1, 2, 3, 5. Bus 31E, 200E', 'Shelter, but no bench.'],
  ['Drvenija', 43.85671, 18.4236, 'Tram 1, 2, 3, 5. Bus 31E, 200E', 'Bench, but no shelter. Not wheelchair accessible.'],
  ['Drvenija Terminal', 43.85608, 18.42338, 'Trolleybus 101, 103, 105. Bus 18, 41', 'Shelter, bench and tactile paving. Not wheelchair accessible.'],
  ['Pošta', 43.85659, 18.42011, 'Tram 1, 2, 3, 5. Bus 16, 31E, 200E', 'Bench, but no shelter. Not wheelchair accessible.'],
  ['Skenderija', 43.85638, 18.41357, 'Tram 1, 2, 3, 5. Bus 31E, 200E', 'Shelter and bench.'],
  ['Marijin Dvor', 43.85575, 18.40742, 'Tram 1, 2, 3, 5, 6. Bus 31E, 200E', 'Shelter and bench. Not wheelchair accessible.'],
  ['Muzeji', 43.85547, 18.40253, 'Tram 1, 2, 3, 5, 6. Bus 31E, 200E', 'Shelter and bench.'],
  ['Katedrala', 43.85974, 18.42533, 'Tram 1, 2, 3, 5. Bus 31E', 'Bench, but no shelter.'],
  ['Banka', 43.85892, 18.41974, 'Tram 1, 2, 3, 5. Bus 31E', 'Shelter and bench. Not wheelchair accessible.'],
  ['Dom Armije', 43.85791, 18.42431, 'Bus 16', 'Shelter and bench. Not wheelchair accessible.'],
  ['Trg Austrije', 43.85673, 18.42926, 'Trolleybus 101, 103, 105', 'Shelter and bench, but no tactile paving. Not wheelchair accessible.'],
  ['Hamze Hume', 43.85732, 18.41237, 'Trolleybus 102, 107. Bus 16', 'Bench and tactile paving, but no shelter. Not wheelchair accessible.'],
  ['Željeznička stanica', 43.85955, 18.40012, 'Tram 1, 4', ''],
];

// Made-up reviews for the demo: place, rating, easy entrance, helpful staff, easy inside, comment
const reviews = [
  ['Sarajevo City Center', 5, 1, 1, 1, 'The floors are flat and staff walked me to the lift.'],
  ['Sarajevo City Center', 4, 1, 1, 0, 'Easy to enter, but it is loud and hard to find your way at busy times.'],
  ['War Childhood Museum', 5, 1, 1, 1, 'Staff described the exhibits to me.'],
  ['National Theatre', 3, 0, 1, 1, 'There are steps at the entrance, but staff came to help.'],
  ['Sebilj, Baščaršija', 4, 1, 1, 0, 'You can hear the fountain, which makes it a good landmark. The ground is uneven.'],
  ['Vijećnica (City Hall)', 3, 0, 1, 1, 'There are steps at the front. Inside it is calm and easy to follow.'],
  ['Historical Museum', 4, 1, 1, 0, 'A guide read the signs to me. Some rooms are dark.'],
  ['National Museum', 3, 0, 1, 1, 'The entrance has steps. The staff were patient and kind.'],
  ['Youth Theatre', 5, 1, 1, 1, 'Someone met me at the door and showed me to my seat.'],
  ['Apoteka Baščaršija', 4, 1, 1, 1, 'The pharmacist read the instructions to me.'],
  ['Vatra', 4, 1, 1, 0, 'The waiter read the menu to me. The tables are close together.'],
  ['Spazio', 3, 1, 1, 0, 'Friendly staff, but the music makes it hard to talk.'],
  ['Kawa', 5, 1, 1, 1, 'Quiet and small, so it is easy to find the counter.'],
  ['Slastičarna Badem', 4, 0, 1, 1, 'The door is easy to miss, but they described every cake.'],
  ['Kastel', 5, 1, 1, 1, 'A waiter guided me to the table and read the menu.'],
  ['Ćevabdžinica Nune', 4, 1, 1, 0, 'Quick and friendly. It gets crowded at lunch.'],
  ['Inat kuća', 3, 0, 1, 0, 'Helpful staff, but the rooms are narrow and have steps.'],
  ['Alta Shopping Center', 4, 1, 1, 1, 'Wide halls and automatic doors.'],
  ['ARIA Mall', 4, 1, 0, 1, 'Easy to walk through, but I did not find an information desk.'],
  ['Konzum supermarket', 3, 1, 1, 0, 'A worker helped me shop. Boxes were standing between the shelves.'],
  ['Eye Clinic (Očna klinika)', 4, 1, 1, 0, 'Staff know how to guide blind people. The corridors are long.'],
  ['Emergency Clinic (Klinika urgentne medicine)', 4, 1, 1, 1, 'Someone helped me as soon as I came in.'],
  ['General Hospital (Opća bolnica)', 3, 1, 1, 0, 'Ask at the entrance, because it is easy to get lost.'],
  ['Dežurna apoteka Marijin Dvor (pharmacy)', 5, 1, 1, 1, 'The counter is straight ahead and the staff explain everything.'],
  ['Pošta Obala (post office)', 4, 1, 1, 1, 'They filled in the form for me.'],
  ['Intesa Sanpaolo bank', 4, 1, 1, 1, 'A worker took me to the right desk.'],
  ['NLB Banka', 3, 1, 1, 0, 'Friendly staff, but the ticket machine does not speak.'],
  ['Sacred Heart Cathedral', 3, 0, 1, 1, 'There are steps outside. Inside it is quiet and you can hear the space.'],
];

const hazards = [
  ['Broken pavement. Keep close to the buildings.', 43.85776, 18.42863],
  ['Uneven cobblestones and stalls in the walkway.', 43.85937, 18.4311],
];

// Runs at every start. It adds places that are missing and updates the category of the others.
export function seedPlaces(db) {
  const findPlace = db.prepare('SELECT id FROM places WHERE name = ?');
  const addPlace = db.prepare('INSERT INTO places (name, category, wheelchair, lat, lng) VALUES (?, ?, ?, ?, ?)');
  const setCategory = db.prepare('UPDATE places SET category = ? WHERE id = ?');

  for (const [name, category, ...rest] of places) {
    const existing = findPlace.get(name);
    if (existing) setCategory.run(category, existing.id);
    else addPlace.run(name, category, ...rest);
  }
}

// Runs at every start and adds the sample reviews that are missing. They have no user_id.
export function seedReviews(db) {
  const findPlace = db.prepare('SELECT id FROM places WHERE name = ?');
  const findReview = db.prepare('SELECT id FROM reviews WHERE place_id = ? AND comment = ? AND user_id IS NULL');
  const addReview = db.prepare(
    'INSERT INTO reviews (place_id, rating, easy_entrance, helpful_staff, easy_inside, comment) VALUES (?, ?, ?, ?, ?, ?)'
  );

  for (const [name, rating, entrance, staff, inside, comment] of reviews) {
    const place = findPlace.get(name);
    if (!findReview.get(place.id, comment)) addReview.run(place.id, rating, entrance, staff, inside, comment);
  }
}

// Adds the stops and the sample hazards, only the first time.
export function seed(db) {
  if (db.prepare('SELECT COUNT(*) AS n FROM stops').get().n > 0) return;

  const addStop = db.prepare('INSERT INTO stops (name, lat, lng, lines, description) VALUES (?, ?, ?, ?, ?)');
  const addHazard = db.prepare('INSERT INTO hazards (description, lat, lng) VALUES (?, ?, ?)');

  stops.forEach((row) => addStop.run(...row));
  hazards.forEach((row) => addHazard.run(...row));
}

// lines.json holds the bus, trolleybus and tram lines from OpenStreetMap.
export function seedLines(db) {
  if (db.prepare('SELECT COUNT(*) AS n FROM lines').get().n > 0) return;

  const lines = JSON.parse(readFileSync(new URL('./lines.json', import.meta.url), 'utf8'));
  const addLine = db.prepare('INSERT INTO lines (type, number) VALUES (?, ?)');
  const addStop = db.prepare('INSERT INTO line_stops (line_id, position, name, lat, lng) VALUES (?, ?, ?, ?, ?)');

  db.exec('BEGIN');
  for (const line of lines) {
    const { lastInsertRowid } = addLine.run(line.type, line.number);
    line.stops.forEach(([name, lat, lng], position) => addStop.run(lastInsertRowid, position, name, lat, lng));
  }
  db.exec('COMMIT');
}
