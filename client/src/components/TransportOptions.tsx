import type { LineOption, LineStop, WalkingRoute } from '../types';
import { ReadAloudButton } from './ReadAloudButton';

function describeOption(option: LineOption) {
  const stops = option.stopCount === 1 ? '1 stop' : `${option.stopCount} stops`;
  return `Get on at ${option.board.name}, towards ${option.towards}. Ride ${stops} and get off at ${option.leave.name}, about ${option.leave.metres} metres from your destination.`;
}

type Props = {
  transport: NonNullable<WalkingRoute['transport']>;
  onWalkToStop: (stop: LineStop) => void;
};

// The real lines, shown when the destination is far away.
export function TransportOptions({ transport, onWalkToStop }: Props) {
  const { outsideCity, options } = transport;

  let intro = 'These lines take you there without changing.';
  if (outsideCity) {
    intro = 'You are outside the area of the Sarajevo city lines. First take a bus to the main bus station, Autobuska stanica Sarajevo. Ask the bus company for times.';
    if (options.length > 0) intro += ' From there, continue with one of these lines.';
  } else if (options.length === 0) {
    intro = 'We did not find a line that goes there without changing. A taxi may be easier, or ask the transport company.';
  }

  const spoken = [intro, ...options.map((o) => `${o.type} ${o.number}. ${describeOption(o)}`)].join(' ');

  return (
    <section>
      <h2>Real lines</h2>
      <p className="my-3">{intro}</p>
      <ReadAloudButton text={spoken} label="Read options aloud" />
      <ul className="mt-2">
        {options.map((option) => (
          <li key={`${option.type}${option.number}${option.towards}`} className="row">
            <h3 className="text-xl font-bold">{option.type} {option.number}</h3>
            <p>{describeOption(option)}</p>
            {!outsideCity && (
              <button type="button" className="button-light mt-3" onClick={() => onWalkToStop(option.board)}>
                Walk to {option.board.name}, about {option.board.metres} metres
              </button>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-base">We do not have timetables. Lines can change, so check before you travel.</p>
    </section>
  );
}
