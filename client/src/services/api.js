// All communication with the backend lives here.
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const getSession = () => JSON.parse(sessionStorage.getItem('session'));
export const saveSession = ({ token, email }) => sessionStorage.setItem('session', JSON.stringify({ token, email }));
export const clearSession = () => sessionStorage.removeItem('session');

async function request(path, { method = 'GET', json, form } = {}) {
  const token = getSession()?.token;
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers['Content-Type'] = 'application/json';

  const res = await fetch(BASE + path, { method, headers, body: form || (json && JSON.stringify(json)) });
  if (res.ok) return res;
  if (res.status === 401 && token) window.dispatchEvent(new Event('logout'));
  const error = await res.json().catch(() => ({}));
  throw new Error(error.message || 'Request failed');
}

const data = async (path, options) => (await request(path, options)).json();

export const authenticate = (mode, json) => data(`/auth/${mode}`, { method: 'POST', json });
export const getApplications = (params) => data(`/applications?${new URLSearchParams(params)}`);
export const getStats = () => data('/applications/stats');
export const createApplication = (form) => data('/applications', { method: 'POST', form });
export const updateApplication = (id, json) => data(`/applications/${id}`, { method: 'PUT', json });
export const deleteApplication = (id) => data(`/applications/${id}`, { method: 'DELETE' });
export const replaceResume = (id, form) => data(`/applications/${id}/resume`, { method: 'PUT', form });

// A plain link cannot send the token, so fetch the file and then save it.
export async function downloadResume(id, name) {
  const blob = await (await request(`/applications/${id}/resume`)).blob();
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, download: name });
  link.click();
  URL.revokeObjectURL(url);
}
