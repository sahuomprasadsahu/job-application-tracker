// Needs a running server (npm run dev), then: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';

const BASE = process.env.API_URL || 'http://localhost:5000/api';

async function call(path, { token, method = 'GET', json, form } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (json) headers['Content-Type'] = 'application/json';
  const res = await fetch(BASE + path, { method, headers, body: form || (json && JSON.stringify(json)) });
  const isJson = res.headers.get('content-type')?.includes('application/json');
  return { status: res.status, body: isJson ? await res.json() : await res.text() };
}

const form = (fields, file) => {
  const f = new FormData();
  Object.entries(fields).forEach(([k, v]) => f.append(k, v));
  if (file) f.append('resume', new Blob([file]), 'resume.pdf');
  return f;
};

const job = { companyName: 'Frigga', jobRole: 'Intern', appliedDate: '2026-12-26' };

test('login, CRUD, resume and user isolation', async () => {
  const stamp = Date.now();
  const signup = (name) =>
    call('/auth/register', { method: 'POST', json: { email: `${name}${stamp}@test.com`, password: 'password123' } });
  const a = (await signup('a')).body.token;
  const b = (await signup('b')).body.token;
  assert.ok(a && b);

  assert.equal((await call('/applications')).status, 401);
  assert.equal((await call('/auth/login', { method: 'POST', json: { email: `a${stamp}@test.com`, password: 'wrong-pass' } })).status, 401);
  assert.equal((await call('/auth/login', { method: 'POST', json: { email: { $ne: null }, password: 'password123' } })).status, 401);

  const made = await call('/applications', { token: a, method: 'POST', form: form(job, '%PDF-1.4 demo') });
  assert.equal(made.status, 201);
  const id = made.body.data._id;

  // User B must not see or touch A's record.
  assert.equal((await call('/applications', { token: b })).body.data.length, 0);
  assert.equal((await call('/applications/stats', { token: b })).body.data.Total, 0);
  assert.equal((await call(`/applications/${id}`, { token: b })).status, 404);
  assert.equal((await call(`/applications/${id}`, { token: b, method: 'PUT', json: { notes: 'x' } })).status, 404);
  assert.equal((await call(`/applications/${id}/resume`, { token: b })).status, 404);
  assert.equal((await call(`/applications/${id}/resume`, { token: b, method: 'PUT', form: form({}, '%PDF-1.4 b') })).status, 404);
  assert.equal((await call(`/applications/${id}`, { token: b, method: 'DELETE' })).status, 404);

  assert.equal((await call(`/applications/${id}/resume`, { token: a })).body, '%PDF-1.4 demo');
  assert.equal((await call(`/applications/${id}/resume`, { token: a, method: 'PUT', form: form({}, '%PDF-1.4 new') })).status, 200);
  assert.equal((await call(`/applications/${id}/resume`, { token: a })).body, '%PDF-1.4 new');
  assert.equal((await call(`/applications/${id}`, { token: a, method: 'PUT', json: { status: 'Interview' } })).body.data.status, 'Interview');
  assert.equal((await call('/applications/stats', { token: a })).body.data.Interview, 1);
  assert.equal((await call('/applications?search=frig&status=Interview', { token: a })).body.data.length, 1);

  assert.equal((await call('/applications', { token: a, method: 'POST', form: form(job, 'not a pdf') })).status, 400);
  assert.equal((await call('/applications', { token: a, method: 'POST', form: form(job, '%PDF-' + 'x'.repeat(5 * 1024 * 1024)) })).status, 400);
  assert.equal((await call('/applications', { token: a, method: 'POST', form: form({ jobRole: 'x' }) })).status, 400);
  assert.equal((await call('/applications/abc', { token: a })).status, 400);

  assert.equal((await call(`/applications/${id}`, { token: a, method: 'DELETE' })).status, 200);
});
