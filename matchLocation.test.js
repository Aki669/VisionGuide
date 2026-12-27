import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchLocation } from '../src/matchLocation.ts';

const options = [
  'My location', 'Sebilj, Baščaršija', 'Vijećnica (City Hall)', 'National Theatre', 'National Museum',
  'Eye Clinic (Očna klinika)', 'Emergency Clinic (Klinika urgentne medicine)', 'Apoteka Baščaršija', 'Ćevabdžinica Nune',
  'Inat kuća', 'Vijećnica stop', 'Baščaršija stop', 'Skenderija stop', 'Drvenija stop', 'Marijin Dvor stop', 'Pošta stop',
].map((label) => ({ value: label === 'My location' ? 'me' : label, label }));

const cases = {
  'my location': 'My location',
  'where I am now': 'My location',
  'national theatre': 'National Theatre',
  'take me to the National Museum': 'National Museum',
  'city hall': 'Vijećnica (City Hall)',
  'eye clinic': 'Eye Clinic (Očna klinika)',
  'Sebilj': 'Sebilj, Baščaršija',
  'say bill': 'Sebilj, Baščaršija',
  'bash charshiya stop': 'Baščaršija stop',
  'Skender ear': 'Skenderija stop',
  'Marine door': 'Marijin Dvor stop',
  'vijecnica stop': 'Vijećnica stop',
  'bascarsija stop': 'Baščaršija stop',
  'nationl theater': 'National Theatre',
  'chevapjinica nune': 'Ćevabdžinica Nune',
};

for (const [typed, expected] of Object.entries(cases)) {
  test(`"${typed}" finds ${expected}`, () => assert.equal(matchLocation(typed, options)?.label, expected));
}

test('something unrelated finds nothing', () => assert.equal(matchLocation('banana bread recipe', options), null));
