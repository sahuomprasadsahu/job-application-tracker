import { useState } from 'react';

const empty = { companyName: '', jobRole: '', location: '', appliedDate: '', status: 'Applied', jobUrl: '', notes: '' };

export default function ApplicationForm({ editing, onSave, onCancel }) {
  const [values, setValues] = useState(() =>
    editing
      ? Object.fromEntries(Object.keys(empty).map((k) => [k, k === 'appliedDate' ? editing[k].slice(0, 10) : editing[k] || '']))
      : empty
  );
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);

  // Shared props for every input, to avoid repeating them.
  const field = (name) => ({ name, value: values[name], onChange: (e) => setValues({ ...values, [name]: e.target.value }) });

  async function submit(e) {
    e.preventDefault();
    const formElement = e.target;
    setBusy(true);
    const ok = await onSave(values, file);
    setBusy(false);
    if (ok && !editing) {
      setValues(empty);
      setFile(null);
      formElement.reset();
    }
  }

  return (
    <form onSubmit={submit} className="card grid">
      <h2>{editing ? 'Edit application' : 'Add application'}</h2>
      <label>Company *<input {...field('companyName')} required maxLength={100} /></label>
      <label>Job role *<input {...field('jobRole')} required maxLength={100} /></label>
      <label>Location<input {...field('location')} maxLength={100} /></label>
      <label>Applied date *<input type="date" {...field('appliedDate')} required /></label>
      <label>Status
        <select {...field('status')}>
          {['Applied', 'Interview', 'Rejected', 'Selected'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </label>
      <label>Job URL<input type="url" {...field('jobUrl')} /></label>
      <label className="wide">Notes<textarea {...field('notes')} maxLength={2000} /></label>
      {!editing && (
        <label className="wide">Resume (PDF/DOCX, max 5 MB)
          <input type="file" accept=".pdf,.docx" onChange={(e) => setFile(e.target.files[0] || null)} />
        </label>
      )}
      <div className="wide">
        <button disabled={busy}>{busy ? 'Saving…' : editing ? 'Save changes' : 'Add'}</button>
        {editing && <button type="button" className="link" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
