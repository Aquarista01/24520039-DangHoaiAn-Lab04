import { useEffect, useRef } from 'react';
import {
  Link,
  NavLink,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useSearchParams,
} from 'react-router';
import { plates, selection } from './gallery.js';
import './gallery.css';

function Gallery() {
  const [params, setParams] = useSearchParams();
  const { category, photoId } = selection(params);
  const photo = plates.find((item) => item.id === photoId);
  const visible = plates.filter(
    (item) => category === 'All' || item.category === category,
  );
  const dialog = useRef(null);
  const opener = useRef(null);
  const heading = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const node = dialog.current;
    if (photoId && !node.open) node.showModal();
    if (!photoId && node.open) {
      node.close();
      (opener.current || heading.current)?.focus();
    }
  }, [photoId]);

  function close() {
    if (location.state?.fromGallery) return navigate(-1);
    const next = new URLSearchParams(params);
    next.delete('photoId');
    setParams(next, { replace: true });
  }
  function open(id, trigger) {
    opener.current = trigger;
    const next = new URLSearchParams(params);
    next.set('photoId', id);
    setParams(next, { state: { fromGallery: true } });
  }
  function filter(value) {
    const next = new URLSearchParams(params);
    if (value === 'All') next.delete('category');
    else next.set('category', value);
    setParams(next);
  }
  return (
    <>
      <h1 ref={heading} tabIndex={-1}>
        Photographic evidence
      </h1>
      <p>
        Explore the collection and open a plate to inspect its source and field
        notes.
      </p>
      <div
        className="actions filters"
        aria-label="Filter photographs"
        role="group"
      >
        {['All', 'Space', 'Portraits'].map((item) => (
          <button
            key={item}
            aria-pressed={category === item}
            onClick={() => filter(item)}
          >
            {item}
          </button>
        ))}
      </div>
      <p role="status">{visible.length} photographs</p>
      <div className="plates">
        {visible.map((p, i) => (
          <button
            key={p.id}
            className="plate"
            onClick={(e) => open(p.id, e.currentTarget)}
          >
            <img
              src={'/plates/' + p.id + '.webp'}
              alt={p.alt}
              width={p.width}
              height={p.height}
              fetchPriority={i === 0 ? 'high' : 'auto'}
              loading={i === 0 ? 'eager' : 'lazy'}
            />
            <span className="kicker">{p.category}</span>
            <strong>{p.title}</strong>
          </button>
        ))}
      </div>
      {!visible.length && (
        <button onClick={() => filter('All')}>Show all photographs</button>
      )}
      <dialog
        ref={dialog}
        aria-labelledby="plate-title"
        onKeyDown={(e) => {
          if (e.key === 'Tab') {
            e.preventDefault();
            e.currentTarget.querySelector('button').focus();
          }
        }}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
      >
        {photo && (
          <img
            src={'/plates/' + photo.id + '.webp'}
            alt={photo.alt}
            width={photo.width}
            height={photo.height}
          />
        )}
        <h2 id="plate-title">{photo?.title || 'Photograph unavailable'}</h2>
        <p>
          {photo ? photo.note : 'This photo ID is missing from the collection.'}
        </p>
        {photo && <p>Source · {photo.credit}</p>}
        <button onClick={close}>Close photograph</button>
      </dialog>
    </>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);
  const main = useRef(null);
  useEffect(() => {
    const title = main.current?.querySelector('h1')?.textContent || 'Gallery';
    document.title = title + ' | Field Index';
    if (
      previousPath.current !== pathname &&
      !document.querySelector('dialog[open]')
    ) {
      main.current?.focus();
    }
    previousPath.current = pathname;
  }, [pathname]);
  return (
    <>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header>
        <strong>Field Index</strong>
        <nav aria-label="Collection">
          <NavLink to="/" end>
            Gallery
          </NavLink>
          <NavLink to="/notes">Source notes</NavLink>
        </nav>
      </header>
      <main ref={main} id="content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Gallery />} />
          <Route
            path="/notes"
            element={
              <>
                <h1>Source notes</h1>
                <p>
                  The collection pairs each photograph with a visible
                  observation. Files are served locally so opening a plate never
                  contacts an external image service.
                </p>
                <ul>
                  {plates.map((p) => (
                    <li key={p.id}>
                      <Link to={'/?photoId=' + p.id}>{p.title}</Link> ·{' '}
                      {p.credit}
                    </li>
                  ))}
                </ul>
                <a href="https://scikit-image.org/docs/stable/api/skimage.data.html">
                  Original sample descriptions and credits
                </a>
              </>
            }
          />
          <Route
            path="*"
            element={
              <>
                <h1>Page unavailable</h1>
                <Link to="/">Return to gallery</Link>
              </>
            }
          />
        </Routes>
      </main>
      <footer>Field Index · Photographic collection</footer>
    </>
  );
}
