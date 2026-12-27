import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { matchLocation, type LocationOption } from '../matchLocation';
import { speak, stopSpeaking } from '../speech';

type Props = {
  id: string;
  label: string; // for example "Going to"
  value: string; // the chosen option, or empty when nothing is chosen yet
  onChange: (value: string) => void;
  options: LocationOption[];
};

export const MY_LOCATION: LocationOption = { value: 'me', label: 'My location' };

// The user types a location. The first Enter reads it back, and the second Enter confirms it.
export function LocationInput({ id, label, value, onChange, options }: Props) {
  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState('');
  const wasReadBack = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const chosen = options.find((option) => option.value === value);

  // The browser does not send the form until a real location is chosen.
  useEffect(() => {
    input.current?.setCustomValidity(chosen ? '' : 'Type the name of a place or stop, then press Enter.');
  }, [chosen]);

  function say(text: string) {
    setMessage(text);
    speak(text);
  }

  function handleTyping(text: string) {
    stopSpeaking();
    setTyped(text);
    setMessage('');
    onChange('');
    wasReadBack.current = false;
  }

  // Finds the location for the typed text and reads it back.
  function readBack(ending: string) {
    const match = chosen ?? matchLocation(typed, options);
    if (!match) return say(`You typed ${typed || 'nothing'}. I did not find that location. Please type it again.`);

    const youTyped = chosen || typed.toLowerCase() === match.label.toLowerCase() ? '' : `You typed ${typed}. `;
    onChange(match.value);
    wasReadBack.current = true;
    say(`${youTyped}${label}: ${match.label}. ${ending}`);
  }

  function handleKey(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== 'Enter') return;
    event.preventDefault(); // Enter must not send the form yet
    if (chosen && wasReadBack.current) return goToNextField();
    readBack('Press Enter to confirm, or type again to change it.');
    setTimeout(() => input.current?.select()); // typing again replaces the old text
  }

  function goToNextField() {
    const fields = Array.from(input.current!.form!.elements) as HTMLInputElement[];
    const next = fields[fields.indexOf(input.current!) + 1];
    next.focus();
    setMessage('Confirmed.');
    speak(`Confirmed. Next: ${next.labels?.[0]?.innerText ?? next.innerText}.`);
  }

  return (
    <div>
      <label htmlFor={id}>{label}</label>
      <input ref={input} id={id} list={`${id}-list`} autoComplete="off" aria-describedby={`${id}-help`}
        value={chosen ? chosen.label : typed}
        onChange={(e) => handleTyping(e.target.value)}
        onKeyDown={handleKey}
        onFocus={(e) => e.target.select()}
        onBlur={() => typed && !chosen && readBack('')} />
      <datalist id={`${id}-list`}>
        {options.map((option) => <option key={option.value} value={option.label} />)}
      </datalist>
      <p id={`${id}-help`} className="text-base">{message || 'Type a name, then press Enter.'}</p>
    </div>
  );
}
