// Holds the data and passes it down to the components.
import { useState, useEffect, useCallback } from 'react';
import Stats from '../components/Stats.jsx';
import ApplicationForm from '../components/ApplicationForm.jsx';
import ApplicationList from '../components/ApplicationList.jsx';
import * as api from '../services/api.js';

export default function DashboardPage({ email, onLogout }) {
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({});
  const [filters, setFilters] = useState({ search: '', status: '' });
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [list, counts] = await Promise.all([api.getApplications(filters), api.getStats()]);
      setItems(list.data);
      setStats(counts.data);
    } catch (err) {
      setError(err.message);
    }
  }, [filters]);

  useEffect(() => { load(); }, [load]); // reload when search or filter changes

  // Runs an action, shows its error if any, then refreshes the screen.
  async function run(action) {
    setError('');
    try {
      await action();
      await load();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    }
  }

  return (
    <>
      <nav>
        <strong>Job Application Tracker</strong>
        <span>{email} <button onClick={onLogout}>Log out</button></span>
      </nav>
      <main>
        <Stats stats={stats} />
        {error && <p className="error">{error}</p>}
        <ApplicationForm
          key={editing?._id || 'new'}
          editing={editing}
          onCancel={() => setEditing(null)}
          onSave={async (values, file) => {
            const ok = await run(async () => {
              if (editing) return api.updateApplication(editing._id, values);
              const form = new FormData();
              Object.entries(values).forEach(([k, v]) => form.append(k, v));
              if (file) form.append('resume', file);
              return api.createApplication(form);
            });
            if (ok) setEditing(null);
            return ok;
          }}
        />
        <div className="filters">
          <input placeholder="Search company or role" value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All statuses</option>
            {['Applied', 'Interview', 'Rejected', 'Selected'].map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>
        <ApplicationList
          items={items}
          onEdit={(item) => { setEditing(item); window.scrollTo(0, 0); }}
          onStatus={(id, status) => run(() => api.updateApplication(id, { status }))}
          onDelete={(item) => window.confirm(`Delete ${item.companyName}?`) && run(async () => {
            await api.deleteApplication(item._id);
            if (editing?._id === item._id) setEditing(null);
          })}
          onDownload={(item) => run(() => api.downloadResume(item._id, item.resume.originalName))}
          onReplace={(id, file) => {
            const form = new FormData();
            form.append('resume', file);
            return run(() => api.replaceResume(id, form));
          }}
        />
      </main>
    </>
  );
}
