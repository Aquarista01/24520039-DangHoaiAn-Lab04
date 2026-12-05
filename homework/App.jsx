import { useEffect, useState } from 'react';
import { Link, NavLink, Route, Routes, useParams } from 'react-router';
import { request } from './api.js';
import { matrix } from './tribunal.js';
import { useAppealSlaTimer } from './useAppealSlaTimer.js';
import AppealForm from './AppealForm.jsx';
import './review.css';

function CaseIndex() {
  return (
    <>
      <h1>Appeal tribunal</h1>
      <p>
        Open a player dossier to inspect the evidence, compare sanctions and
        file a reasoned appeal.
      </p>
      <div className="grid">
        {[
          ['himass', 'Himass', 'Replay timing'],
          ['tanvuu', 'TanVuu', 'Communication delay'],
        ].map(([id, name, subject]) => (
          <section key={id} className="panel">
            <span className="kicker">{subject}</span>
            <h2>{name}</h2>
            <Link to={'/dossier/' + id}>Open {name} dossier</Link>
          </section>
        ))}
      </div>
    </>
  );
}
function CaseReview({ data }) {
  const { dossier, offset } = data;
  const [receipt, setReceipt] = useState(data.receipt);
  const remaining = useAppealSlaTimer(Date.parse(dossier.deadline), offset);
  const result = matrix(dossier.imposed, dossier.reference);
  const clock = [
    Math.floor(remaining / 3600),
    Math.floor(remaining / 60) % 60,
    remaining % 60,
  ]
    .map((n) => String(n).padStart(2, '0'))
    .join(':');
  return (
    <>
      <Link to="/">All dossiers</Link>
      <h1>{dossier.name}</h1>
      <p>{dossier.summary}</p>
      <div className="grid">
        <section className="panel">
          <h2>Evidence record</h2>
          <ul>
            {dossier.evidence.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <h2>Sanction comparison</h2>
          <dl>
            {[
              ['Imposed', dossier.imposed + ' days'],
              ['Reference', dossier.reference + ' days'],
              ['Difference', result.difference + ' days'],
              ['Relative duration', result.ratio + '×'],
            ].map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="panel">
          <div className="kicker">Filing window</div>
          <p className="clock" role="timer" aria-label="Time remaining">
            {clock}
          </p>
          <p>
            Closes{' '}
            <time dateTime={dossier.deadline}>
              {new Date(dossier.deadline).toLocaleString()}
            </time>
          </p>
          {receipt ? (
            <div role="status">
              <h2>Appeal received</h2>
              <p>{receipt.ground}</p>
              <p>
                Receipt <code>{receipt.id}</code>
              </p>
            </div>
          ) : (
            <AppealForm
              player={dossier._id}
              closed={!remaining}
              onFiled={setReceipt}
            />
          )}
        </section>
      </div>
    </>
  );
}
function Dossier({ player }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const sent = Date.now();
    request('dossiers/' + encodeURIComponent(player), {
      signal: controller.signal,
    })
      .then((result) => {
        if (!controller.signal.aborted)
          setData({ ...result, offset: result.now - (sent + Date.now()) / 2 });
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      });
    return () => controller.abort();
  }, [player, attempt]);
  if (error)
    return (
      <>
        <h1>Dossier unavailable</h1>
        <p role="alert">{error}</p>
        <button
          onClick={() => {
            setError('');
            retry((n) => n + 1);
          }}
        >
          Retry
        </button>{' '}
        <Link to="/">All dossiers</Link>
      </>
    );
  return data ? (
    <CaseReview data={data} />
  ) : (
    <p role="status">Loading dossier…</p>
  );
}
function DossierRoute() {
  const { playerID } = useParams();
  return <Dossier key={playerID} player={playerID} />;
}
export default function App() {
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header>
        <strong>Review Desk</strong>
        <nav aria-label="Dossiers">
          <NavLink to="/dossier/himass">Himass</NavLink>
          <NavLink to="/dossier/tanvuu">TanVuu</NavLink>
        </nav>
      </header>
      <main id="content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<CaseIndex />} />
          <Route path="/dossier/:playerID" element={<DossierRoute />} />
          <Route
            path="*"
            element={
              <>
                <h1>Page unavailable</h1>
                <Link to="/">All dossiers</Link>
              </>
            }
          />
        </Routes>
      </main>
      <footer>
        Classroom simulation · All evidence, sanctions and deadlines are
        fictional.
      </footer>
    </>
  );
}
