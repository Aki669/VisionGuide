import type { DemoBus } from '../types';
import { ReadAloudButton } from './ReadAloudButton';
import { StepList, stepsText } from './StepList';

const WARNING = 'This bus is not real.';

// The bus trip comes first on the page, so it is read automatically.
type Props = { bus: DemoBus; summary: string };

export function DemoBusTrip({ bus, summary }: Props) {
  const ride = `Get on bus 27E near you. It leaves in ${bus.leavesIn} minutes. Ride for about ${bus.minutes} minutes and get off at ${bus.exit.name}.`;
  const walk = `From ${bus.exit.name}, walk ${bus.walk.metres} metres to your destination.`;
  const spoken = `${summary} ${bus.name}. ${WARNING} ${ride} ${walk} ${stepsText(bus.walk.steps)}`;

  return (
    <section className="my-6">
      <h2>{bus.name}</h2>
      <p className="font-bold">{WARNING}</p>
      <p className="my-3 text-xl">{ride}</p>
      <ReadAloudButton text={spoken} label="Read bus trip aloud" autoStart readOnR />
      <h3 className="mt-5 text-xl font-bold">{walk}</h3>
      <StepList steps={bus.walk.steps} />
    </section>
  );
}
