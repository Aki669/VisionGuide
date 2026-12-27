import { useEffect } from 'react';
import { getPageText } from './pageText';
import { speak } from './speech';

// Reads what is under the mouse when the mouse rests on it for one second.

const REST_TIME = 1000; // milliseconds
const FIELDS = 'input, select, textarea';
const READABLE = `${FIELDS}, .leaflet-marker-icon, a, button, label, h1, h2, h3, p, li`;

// Finds the smallest part of the page that makes sense on its own. Empty space gives null.
function findReadable(element: Element) {
  // The review box asks its own questions, and a "Stop reading" button must stay quiet.
  if (element.closest('dialog, [data-quiet]')) return null;
  return element.closest(READABLE);
}

function getText(element: Element) {
  if (element.matches('.leaflet-marker-icon')) return element.getAttribute('title') ?? '';
  if (!element.matches(FIELDS)) return getPageText(element);

  const field = element as HTMLInputElement;
  const label = field.labels?.[0]?.innerText ?? '';
  if (field.type === 'password') return label; // never say a password out loud
  if (field.type === 'checkbox' || field.type === 'radio') return `${label}. ${field.checked ? 'Chosen' : 'Not chosen'}.`;
  return `${label}. ${field.value || 'Empty'}.`;
}

export function useMouseReader() {
  useEffect(() => {
    let timer = 0;
    let position = '';
    let current: Element | null = null; // what the mouse is on now
    let handled: Element | null = null; // already read or clicked, so we do not repeat it

    function handleMove(event: MouseEvent) {
      // Browsers also send this event when the page moves under a still mouse.
      const newPosition = `${event.clientX},${event.clientY}`;
      if (newPosition === position) return;
      position = newPosition;

      clearTimeout(timer);
      current = findReadable(event.target as Element);
      if (current !== handled) handled = null;
      if (!current || handled) return;

      timer = window.setTimeout(() => {
        handled = current;
        const text = current?.isConnected ? getText(current) : '';
        if (text) speak(text);
      }, REST_TIME);
    }

    // A click, a key or scrolling means the user is doing something else.
    function cancel() {
      clearTimeout(timer);
      handled = current;
    }

    const otherActions = ['click', 'keydown', 'wheel'];
    document.addEventListener('mousemove', handleMove);
    otherActions.forEach((name) => document.addEventListener(name, cancel));
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousemove', handleMove);
      otherActions.forEach((name) => document.removeEventListener(name, cancel));
    };
  }, []);
}
