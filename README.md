# Vision Guide

A web application that helps blind and visually impaired people get around Sarajevo.

- **Places:** accessibility ratings and reviews, which can be read aloud or dictated
- **Stops:** tram, trolleybus and bus stops with their lines and a description
- **Plan a route:** walking steps that include nearby stops and hazards. For a walk over 1.5 km it suggests direct bus, trolleybus and tram lines. Walks over 600 m also show an imaginary bus with walking steps from its last stop
- **Hazards:** reports of broken pavements, roadworks and other problems

On every page, press **R** to read the page aloud and **S** to stop. Rest the mouse on something for one second to hear only that.

## Run it

You need [Node.js](https://nodejs.org) 24 or newer and an internet connection for the map and directions.

```bash
npm install
npm run dev
```

Open http://localhost:5173. Run the tests with `npm test`.

The database file `server/data.db` is created on the first start. To reset it, stop the app, delete the file and start again.

## How it is built

| Part | Technology | Folder |
| --- | --- | --- |
| Website | React, TypeScript, Tailwind, Leaflet | `client/src` |
| Server | Node.js, Express | `server/src` |
| Database | SQLite | `server/src/db.js` |

| Request | What it does | Login needed |
| --- | --- | --- |
| `POST /api/auth/register`, `/login`, `/logout` | Accounts | No |
| `GET /api/places`, `/api/places/:id` | Places and their reviews | No |
| `POST /api/places/:id/reviews` | Add a review | Yes |
| `GET /api/stops` | Stops | No |
| `PUT /api/stops/:id` | Change a stop description | Yes |
| `GET /api/hazards` | Hazards | No |
| `POST /api/hazards`, `DELETE /api/hazards/:id` | Report a hazard, or remove your own | Yes |
| `GET /api/route?from=lat,lng&to=lat,lng` | Walking steps, plus public transport for long trips | No |

## Good to know

- Map, directions, stops, lines and access details come from [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors (December 2026) and may be out of date.
- Public transport covers 24 Sarajevo lines, without timetables or changes between lines. Trolleybus 105 is missing because its stops are in the wrong order in the source data.
- Reviews and hazards labelled "Sample" are made up for the demo, and they count towards the ratings. "Bus 27E (example)" and its "Stop 15" are imaginary too.
- To find a route, the start and destination are sent to routing.openstreetmap.de. They are not saved in our database.
- Dictation may send audio to the browser maker's speech service, and it does not work in every browser.

## Use of AI

We used an AI assistant (Claude) to help write this project.
