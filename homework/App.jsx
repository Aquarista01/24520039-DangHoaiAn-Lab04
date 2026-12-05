import { useEffect, useRef, useState } from 'react';
import { request } from './api.js';
import { direction, nextProfile, score } from './deck.js';
import './cards.css';

const shortcuts = {
  ArrowLeft: 'pass',
  ArrowRight: 'like',
  ArrowUp: 'skip',
  Backspace: 'undo',
};

export default function App() {
  const [profiles, setProfiles] = useState([]);
  const [deck, setDeck] = useState(null);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);
  const [attempt, retry] = useState(0);
  const busy = useRef(false);
  const start = useRef(null);
  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([request('profiles', options), request('deck', options)])
      .then(([items, state]) => {
        if (!controller.signal.aborted) {
          setProfiles(items);
          setDeck(state);
        }
      })
      .catch((e) => {
        if (!controller.signal.aborted) setError(e.message);
      });
    return () => controller.abort();
  }, [attempt]);
  const history = deck?.history || [];
  const card = nextProfile(profiles, history);

  async function act(action) {
    if (busy.current || !deck || (action === 'undo' ? !history.length : !card))
      return;
    busy.current = true;
    setPending(true);
    setError('');
    try {
      setDeck(
        await request('swipe', {
          method: 'POST',
          body: JSON.stringify({
            action,
            profileId: card?.id,
            revision: deck.revision,
          }),
        }),
      );
    } catch (e) {
      setError(e.message);
      try {
        setDeck(await request('deck'));
      } catch {
        setDeck(null);
      }
    } finally {
      busy.current = false;
      setPending(false);
    }
  }
  function keyDown(e) {
    const action = shortcuts[e.key];
    if (!action || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    if (!e.repeat) act(action);
  }
  function pointerDown(e) {
    if (!e.isPrimary || e.button !== 0) return;
    start.current = { id: e.pointerId, x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function pointerUp(e) {
    const from = start.current;
    if (from?.id !== e.pointerId) return;
    start.current = null;
    const action = direction(e.clientX - from.x, e.clientY - from.y);
    if (action) act(action);
  }
  return (
    <>
      <a className="skip" href="#content">
        Skip to deck
      </a>
      <header>
        <strong>First Impressions</strong>
        <span>Social card deck</span>
      </header>
      <main id="content" tabIndex={-1} onKeyDown={keyDown}>
        <h1>Meet your deck.</h1>
        <p>Like, pass or skip a profile. Change your mind with undo.</p>
        {error && (
          <p role="alert">
            {error}{' '}
            <button
              onClick={() => {
                setError('');
                retry((n) => n + 1);
              }}
            >
              Reload deck
            </button>
          </p>
        )}
        {!deck && !error && <p role="status">Loading profiles…</p>}
        {deck && (
          <div className="desk">
            <section aria-label="Swipe deck">
              <article
                className="profile"
                tabIndex={0}
                aria-label="Profile card"
                aria-describedby="controls"
                onPointerDown={pointerDown}
                onPointerUp={pointerUp}
                onPointerCancel={() => {
                  start.current = null;
                }}
              >
                <div className="kicker">
                  {card ? card.topic : 'End of deck'}
                </div>
                <h2>{card ? card.name : 'All caught up.'}</h2>
                <p>
                  {card ? card.prompt : 'Use undo to revisit your last choice.'}
                </p>
              </article>
              <div className="actions choices">
                {['pass', 'skip', 'like', 'undo'].map((action) => (
                  <button
                    key={action}
                    className={action === 'like' ? 'primary' : ''}
                    disabled={
                      pending || (action === 'undo' ? !history.length : !card)
                    }
                    onClick={() => act(action)}
                  >
                    {action}
                  </button>
                ))}
              </div>
              <p id="controls">
                Focus the card for shortcuts. Left passes, right likes, up skips
                and Backspace undoes. You can also drag the card.
              </p>
            </section>
            <aside className="panel">
              <h2>Session record</h2>
              <p role="status">
                Score {score(history)} · {history.length} of {profiles.length}{' '}
                reviewed
              </p>
              <p>Like +10 · Pass −5 · Skip −5</p>
              {history.length ? (
                <ol reversed>
                  {[...history].reverse().map((entry) => (
                    <li key={entry.profileId}>
                      {profiles.find((p) => p.id === entry.profileId)?.name} ·{' '}
                      {entry.action}
                    </li>
                  ))}
                </ol>
              ) : (
                <p>Your choices will appear here.</p>
              )}
            </aside>
          </div>
        )}
      </main>
      <footer>First Impressions · Fictional profiles</footer>
    </>
  );
}
