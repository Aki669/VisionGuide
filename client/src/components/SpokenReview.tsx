import { useEffect, useRef, useState } from 'react';
import { canListen, findRating, listen, NOT_HEARD, speak, stopSpeaking } from '../speech';

const WAIT_FOR_NEXT_TAP = 800; // milliseconds
const TIME_TO_CANCEL = 5000;
const YES_NO_HELP = 'Tap once for yes. Tap twice for no.';
const TAP_RATING_HELP = 'Tap 1 to 5 times.';
const RATING_HELP = canListen ? 'Say a number, or tap 1 to 5 times.' : TAP_RATING_HELP;

type Props = {
  questions: string[];
  onAnswer: (index: number, answer: boolean) => void;
  onFinish: (rating: number) => void;
  onStop: () => void; // the user closed the box early
};

// A large box that asks each question out loud. The user taps anywhere in it to answer,
// and says or taps the rating at the end. Then the review is saved automatically.
export function SpokenReview({ questions, onAnswer, onFinish, onStop }: Props) {
  const [index, setIndex] = useState(0);
  const [note, setNote] = useState(''); // the last answer, or what went wrong
  const [help, setHelp] = useState(YES_NO_HELP);
  const [rating, setRating] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const taps = useRef(0);
  const timer = useRef(0);
  const stopListening = useRef(() => {});

  const isRating = index === questions.length;
  const question = isRating ? 'How many points out of 5?' : questions[index];

  // Open the box once, and stop everything when it closes.
  useEffect(() => {
    dialog.current?.showModal();
    return () => {
      clearTimeout(timer.current);
      stopListening.current();
      stopSpeaking();
    };
  }, []);

  // Ask each question when it appears.
  useEffect(() => {
    if (isRating) askRating(`${note} ${question} ${RATING_HELP}`, 2);
    else speak(`${note} ${question} ${help}`);
  }, [index]);

  // When we have a rating, leave a few seconds to cancel and then save.
  useEffect(() => {
    if (rating === null) return;
    speak(`${rating} out of 5. Saving your review. Press stop to cancel.`);
    timer.current = window.setTimeout(() => onFinish(rating), TIME_TO_CANCEL);
  }, [rating]);

  // Ask first and listen after, so the microphone does not hear our own voice.
  function askRating(text: string, triesLeft: number) {
    setHelp(RATING_HELP);
    speak(text, (finished) => {
      if (!finished || !canListen) return;
      stopListening.current = listen(
        (texts) => {
          const heard = findRating(texts);
          if (heard) setRating(heard);
          else tryAgain('That was not a number from 1 to 5.', triesLeft - 1);
        },
        (message) => tryAgain(message, message === NOT_HEARD ? triesLeft - 1 : 0)
      );
    });
  }

  function tryAgain(problem: string, triesLeft: number) {
    setNote(problem);
    if (triesLeft > 0) return askRating(`${problem} ${RATING_HELP}`, triesLeft);
    setHelp(TAP_RATING_HELP);
    speak(`${problem} ${TAP_RATING_HELP}`);
  }

  // Count the taps, then wait a moment to see if another one follows.
  function handleTap() {
    if (rating !== null) return;
    stopListening.current();
    stopSpeaking();
    taps.current += 1;
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      const count = taps.current;
      taps.current = 0;
      if (!isRating) {
        const answer = count === 1;
        onAnswer(index, answer);
        setNote(answer ? 'You said yes.' : 'You said no.');
        setIndex(index + 1);
      } else if (count <= 5) {
        setRating(count);
      } else {
        tryAgain('That was more than 5 taps.', 0);
      }
    }, WAIT_FOR_NEXT_TAP);
  }

  return (
    <dialog ref={dialog} onClose={onStop} aria-label="Leave a review"
      className="m-auto h-[92dvh] w-[94vw] max-w-4xl rounded-lg border-4 border-ink bg-white p-4 text-ink backdrop:bg-ink/80">
      <div className="flex h-full flex-col gap-4">
        <button type="button" onClick={handleTap}
          className="flex flex-1 cursor-pointer touch-manipulation select-none flex-col items-center justify-center gap-6 rounded-lg bg-sun p-6 text-center">
          <span>Question {index + 1} of {questions.length + 1}</span>
          <span className="text-4xl font-bold sm:text-5xl">{rating ? `${rating} out of 5` : question}</span>
          <span className="text-2xl">{rating ? 'Saving your review. Press Stop to cancel.' : help}</span>
          <span className="min-h-8 text-xl">{rating ? '' : note}</span>
        </button>
        <button type="button" className="button-light" onClick={onStop}>Stop</button>
      </div>
    </dialog>
  );
}
