import { useEffect, useState, type FormEvent } from 'react';
import { Link, useParams } from 'react-router';
import { api } from '../api';
import { DictateButton } from '../components/DictateButton';
import { ReadAloudButton } from '../components/ReadAloudButton';
import { SpokenReview } from '../components/SpokenReview';
import { speak } from '../speech';
import type { Place, Review, User } from '../types';

const questions = [
  { key: 'easy_entrance', text: 'Was the entrance easy to find?', yes: 'Easy entrance', no: 'Entrance hard to find' },
  { key: 'helpful_staff', text: 'Did someone help you?', yes: 'Helpful staff', no: 'No help from staff' },
  { key: 'easy_inside', text: 'Was it easy to move around inside?', yes: 'Easy to move around', no: 'Hard to move around' },
] as const;

const wheelchairText: Record<string, string> = {
  yes: 'Wheelchair accessible',
  limited: 'Partly wheelchair accessible',
  no: 'Not wheelchair accessible',
  unknown: 'Wheelchair access unknown',
};

// null means the question is not answered yet
type Answer = boolean | null;
type Form = { rating: number; easy_entrance: Answer; helpful_staff: Answer; easy_inside: Answer; comment: string };
const emptyForm: Form = { rating: 0, easy_entrance: null, helpful_staff: null, easy_inside: null, comment: '' };

function describe(review: Review) {
  const answers = questions.map((q) => (review[q.key] ? q.yes : q.no)).join(', ');
  return `${review.rating} out of 5. ${answers}. ${review.comment}`;
}

export function PlaceDetail({ user }: { user: User | null }) {
  const { id } = useParams();
  const [place, setPlace] = useState<(Place & { reviews: Review[] }) | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [reviewing, setReviewing] = useState(false); // true while the spoken review is open
  const [message, setMessage] = useState('');

  function load() {
    return api<Place & { reviews: Review[] }>(`/places/${id}`).then(setPlace).catch((err) => setMessage(err.message));
  }
  useEffect(() => { load(); }, [id]);

  // Saves the review and returns a message for the user.
  async function save(review: Form) {
    let result = 'Thank you, your review is saved.';
    try {
      await api(`/places/${id}/reviews`, 'POST', review);
      setForm(emptyForm);
      await load();
    } catch (err) {
      result = (err as Error).message;
    }
    setMessage(result);
    return result;
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    save(form);
  }

  async function finishSpokenReview(rating: number) {
    setReviewing(false);
    speak(await save({ ...form, rating }));
  }

  if (!place) return <p role="alert">{message || 'Loading'}</p>;

  const summary = `${place.category}. ${wheelchairText[place.wheelchair]}. ${place.rating ? `Rated ${place.rating} out of 5.` : 'No reviews yet.'}`;

  return (
    <>
      <h1>{place.name}</h1>
      <p className="my-4 text-xl">{summary}</p>
      <div className="flex flex-wrap gap-3">
        <Link to={`/route?to=place-${place.id}`} className="button">Plan a route here</Link>
        {user ? (
          <button type="button" className="button-light" onClick={() => setReviewing(true)}>Leave a review</button>
        ) : (
          <Link to="/login" className="button-light">Log in to leave a review</Link>
        )}
        <ReadAloudButton readOnR text={`${place.name}. ${summary} ${place.reviews.map((r) => `${r.author ? 'Review' : 'Sample review'}: ${describe(r)}`).join(' ')}`} />
      </div>

      {reviewing && (
        <SpokenReview
          questions={questions.map((q) => q.text)}
          onAnswer={(index, answer) => setForm((old) => ({ ...old, [questions[index].key]: answer }))}
          onFinish={finishSpokenReview}
          onStop={() => setReviewing(false)}
        />
      )}

      <div className="mt-10 grid gap-10 lg:grid-cols-2">
        <section>
          <h2>Reviews</h2>
          {place.reviews.length === 0 && <p className="mt-2">Be the first to review this place.</p>}
          <ul>
            {place.reviews.map((review) => (
              <li key={review.id} className="row">
                <p className="font-bold">{review.author ?? 'Sample review'}</p>
                <p>{describe(review)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2>Your review</h2>
          {user ? (
            <form onSubmit={submit} className="mt-4 grid gap-5">
              <div>
                <label htmlFor="rating">Your rating</label>
                <select id="rating" required value={form.rating || ''} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}>
                  <option value="" disabled>Choose from 1 to 5</option>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} out of 5</option>)}
                </select>
              </div>
              {questions.map((q) => (
                <fieldset key={q.key}>
                  <legend className="mb-2 font-bold">{q.text}</legend>
                  <div className="flex gap-3">
                    {[true, false].map((answer) => (
                      <button key={String(answer)} type="button" aria-pressed={form[q.key] === answer}
                        className={form[q.key] === answer ? 'button' : 'button-light'}
                        onClick={() => setForm({ ...form, [q.key]: answer })}>
                        {answer ? 'Yes' : 'No'}
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
              <div>
                <label htmlFor="comment">Anything else?</label>
                <textarea id="comment" rows={3} maxLength={500} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} />
                <DictateButton onText={(text) => setForm((old) => ({ ...old, comment: `${old.comment} ${text}`.trim() }))} />
              </div>
              <button className="button">Save review</button>
            </form>
          ) : (
            <p className="mt-2"><Link to="/login" className="font-bold underline">Log in</Link> to leave a review.</p>
          )}
          <p role="status" className="mt-3 font-bold">{message}</p>
        </section>
      </div>
    </>
  );
}
