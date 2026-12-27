import { Link } from 'react-router';
import { ReadAloudButton } from '../components/ReadAloudButton';

const sections = [
  { to: '/places', title: 'Find a place', text: 'See how accessible a place is before you go.' },
  { to: '/stops', title: 'Check a stop', text: 'Hear which lines stop there and what the stop is like.' },
  { to: '/route', title: 'Plan a route', text: 'Get walking steps with stops and hazards along the way.' },
  { to: '/hazards', title: 'Report a hazard', text: 'Warn others about broken pavements or roadworks.' },
];

export function Home() {
  const spoken = `Welcome to Vision Guide. ${sections.map((s) => `${s.title}. ${s.text}`).join(' ')}`;
  return (
    <>
      <h1 className="max-w-3xl sm:text-5xl">Get around Sarajevo with confidence</h1>
      <p className="mt-4 mb-6 max-w-2xl text-xl">
        Vision Guide helps blind and visually impaired people choose a place, get there on foot and know what to expect.
      </p>
      <ReadAloudButton text={spoken} label="Read this page aloud" />
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {sections.map((section) => (
          <li key={section.to}>
            <Link to={section.to} className="block h-full rounded-lg border-2 border-ink bg-mist p-6 hover:bg-sun">
              <span className="block text-2xl font-bold">{section.title}</span>
              {section.text}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
