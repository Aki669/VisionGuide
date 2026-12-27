import { useState } from 'react';
import { canListen, listen } from '../speech';

// Lets the user speak instead of typing. It is hidden when the browser does not support it.
export function DictateButton({ onText }: { onText: (text: string) => void }) {
  const [listening, setListening] = useState(false);
  const [error, setError] = useState('');
  if (!canListen) return null;

  function start() {
    setError('');
    setListening(true);
    listen(
      (texts) => {
        setListening(false);
        onText(texts[0]);
      },
      (message) => {
        setListening(false);
        setError(`${message} You can also type instead.`);
      }
    );
  }

  return (
    <>
      <button type="button" className="button-light" onClick={start} disabled={listening}>
        {listening ? 'Listening, speak now' : 'Speak instead of typing'}
      </button>
      <p role="alert" className="font-bold text-red-800">{error}</p>
    </>
  );
}
