// Everything about talking and listening is in this file.

let current: { speech: SpeechSynthesisUtterance; onEnd: (finished: boolean) => void } | null = null;

// Says a text out loud. onEnd gets true if it was read to the end, and false if it was stopped.
export function speak(text: string, onEnd: (finished: boolean) => void = () => {}) {
  stopSpeaking();
  const speech = new SpeechSynthesisUtterance(text);
  speech.lang = 'en-GB';

  const end = (finished: boolean) => {
    if (current?.speech !== speech) return; // something else is already talking
    const { onEnd: callback } = current;
    current = null;
    callback(finished);
  };
  speech.onend = () => end(true);
  speech.onerror = () => end(false);

  current = { speech, onEnd };
  speechSynthesis.speak(speech);
}

// Waits until the current speech is finished. If that one is stopped, this one is not read either.
export function speakNext(text: string, onEnd: (finished: boolean) => void = () => {}) {
  if (!current) return speak(text, onEnd);
  const previousOnEnd = current.onEnd;
  current.onEnd = (finished) => {
    previousOnEnd(finished);
    if (finished) speak(text, onEnd);
    else onEnd(false);
  };
}

export function stopSpeaking() {
  const stopped = current;
  current = null;
  speechSynthesis.cancel();
  stopped?.onEnd(false);
}

// Not every browser can turn speech into text.
const Recognition = (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition;
export const canListen = Boolean(Recognition);

const BLOCKED = 'The microphone is blocked. Allow it for this site in your browser settings.';
const NO_SERVICE = 'This browser cannot turn speech into text. Try Safari or Chrome.';
export const NOT_HEARD = 'We could not hear you.';

// The browser sends a short error code. We turn it into a message that helps.
const errorMessages: Record<string, string> = {
  'not-allowed': BLOCKED,
  'service-not-allowed': NO_SERVICE,
  network: NO_SERVICE,
};

// Listens once. It calls onText with the possible texts, best guess first, or onError with a message.
// It returns a function that stops listening.
export function listen(onText: (texts: string[]) => void, onError: (message: string) => void) {
  let done = false;
  let timer = 0;
  const recognition = new Recognition();

  function finish(action: () => void) {
    if (done) return;
    done = true;
    clearTimeout(timer);
    action();
  }

  recognition.lang = 'en-GB';
  recognition.maxAlternatives = 5;
  recognition.onresult = (event: any) =>
    finish(() => onText(Array.from(event.results[0], (guess: any) => guess.transcript)));
  recognition.onerror = (event: any) => finish(() => onError(errorMessages[event.error] ?? NOT_HEARD));
  recognition.onend = () => finish(() => onError(NOT_HEARD));

  // Some browsers never answer, so we give up after 20 seconds.
  timer = window.setTimeout(() => {
    finish(() => onError(NO_SERVICE));
    recognition.abort();
  }, 20000);

  recognition.start();
  return () => finish(() => recognition.abort());
}

const words: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5 };
const soundsLike: Record<string, number> = { won: 1, to: 2, too: 2, free: 3, for: 4 };

// Finds a rating from 1 to 5 in what the user said, for example "four" or "4 out of 5".
export function findRating(texts: string[]): number | null {
  for (const text of texts) {
    const clean = text.toLowerCase().replace(/[.,!?]/g, '').trim();
    if (soundsLike[clean]) return soundsLike[clean];
    for (const word of clean.split(/\s+/)) {
      if (/^[1-5]$/.test(word)) return Number(word);
      if (words[word]) return words[word];
    }
  }
  return null;
}
