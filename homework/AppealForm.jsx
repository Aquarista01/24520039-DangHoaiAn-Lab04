import { createContext, useContext, useId, useState } from 'react';
import { grounds, validateAppeal } from './tribunal.js';
import { request } from './api.js';

const Form = createContext(null);
function Field({ name, label, children }) {
  const id = useId();
  const { values, setValue, touch, errors, seen } = useContext(Form);
  const error = seen[name] && errors[name];
  const props = {
    id,
    value: values[name],
    onChange: (e) => setValue(name, e.target.value),
    onBlur: () => touch(name),
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? id + '-error' : undefined,
    required: true,
  };
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {children ? (
        <select {...props}>{children}</select>
      ) : (
        <textarea {...props} rows={5} maxLength={2000} />
      )}
      {error && (
        <span id={id + '-error'} role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
export default function AppealForm({ player, closed, onFiled }) {
  const [values, setValues] = useState({ ground: '', statement: '' });
  const [seen, setSeen] = useState({});
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const errors = validateAppeal(values);
  function touch(name) {
    setSeen((prev) => ({ ...prev, [name]: true }));
  }
  function setValue(name, value) {
    setValues((prev) => ({ ...prev, [name]: value }));
    touch(name);
  }
  async function submit(e) {
    e.preventDefault();
    setSeen({ ground: true, statement: true });
    if (Object.keys(errors).length || closed || pending) return;
    setPending(true);
    setError('');
    try {
      onFiled(
        await request('dossiers/' + player + '/appeals', {
          method: 'POST',
          body: JSON.stringify(values),
        }),
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <Form.Provider value={{ values, errors, seen, touch, setValue }}>
      <form onSubmit={submit} noValidate>
        <h2>File an appeal</h2>
        <Field name="ground" label="Ground for review">
          <option value="">Select a ground</option>
          {grounds.map((g) => (
            <option key={g}>{g}</option>
          ))}
        </Field>
        <Field
          name="statement"
          label="Supporting statement (20–2,000 characters)"
        />
        {error && <p role="alert">{error}</p>}
        <button className="primary" disabled={pending || closed}>
          {closed
            ? 'Filing window closed'
            : pending
              ? 'Filing…'
              : 'File appeal'}
        </button>
      </form>
    </Form.Provider>
  );
}
