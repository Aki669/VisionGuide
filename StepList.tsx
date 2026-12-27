import type { RouteStep } from '../types';

// The full text of all steps, used by the read aloud buttons.
export function stepsText(steps: RouteStep[]) {
  return steps
    .map((step) => {
      const hazards = step.hazards.map((h) => `Hazard nearby: ${h.description}`);
      const stops = step.stops.map((s) => `Stop nearby: ${s.name}. ${s.lines}. ${s.description}`);
      return [step.text, ...hazards, ...stops].join(' ');
    })
    .join(' Then: ');
}

// Walking steps, each with the hazards and stops that are close to it.
export function StepList({ steps }: { steps: RouteStep[] }) {
  return (
    <ol className="mt-4">
      {steps.map((step, index) => (
        <li key={index} className="row">
          <p className="text-xl">{index + 1}. {step.text}</p>
          {step.hazards.map((h) => (
            <p key={h.id} className="mt-2 rounded-lg bg-sun p-3"><strong>Hazard nearby:</strong> {h.description}</p>
          ))}
          {step.stops.map((s) => (
            <p key={s.id} className="mt-2 rounded-lg bg-mist p-3"><strong>{s.name} stop nearby:</strong> {s.lines}. {s.description}</p>
          ))}
        </li>
      ))}
    </ol>
  );
}
