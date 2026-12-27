import { useEffect, useRef, useState } from 'react';
import { speak, speakNext, stopSpeaking } from '../speech';

// Reads a text aloud. With autoStart it begins as soon as the button appears.
// With readOnR the R key reads this text instead of the whole page.
type Props = { text: string; label?: string; autoStart?: boolean; readOnR?: boolean };

export function ReadAloudButton({ text, label = 'Read aloud', autoStart = false, readOnR = false }: Props) {
  const [speaking, setSpeaking] = useState(false);
  const isSpeaking = useRef(false);

  function update(value: boolean) {
    isSpeaking.current = value;
    setSpeaking(value);
  }

  function start() {
    speak(text, () => update(false));
    update(true);
  }

  // The page first announces its name and keys, so we wait for that to finish.
  useEffect(() => {
    if (!autoStart) return;
    update(true);
    speakNext(text, () => update(false));
  }, []);

  // Stop talking when the text changes or the user leaves the page.
  useEffect(() => () => {
    if (isSpeaking.current) stopSpeaking();
  }, [text]);

  return (
    <button type="button" className="button-light" data-read-on-r={readOnR ? text : undefined}
      data-quiet={speaking || undefined}
      onClick={speaking ? stopSpeaking : start}>
      {speaking ? 'Stop reading' : label}
    </button>
  );
}
