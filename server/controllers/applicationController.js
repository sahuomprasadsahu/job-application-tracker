// Rule of this file: every database query includes { user: req.userId }.
import Application, { STATUSES } from '../models/Application.js';
import { saveResume, removeResume, filePath } from '../utils/files.js';

const FIELDS = ['companyName', 'jobRole', 'location', 'appliedDate', 'status', 'jobUrl', 'notes'];

// Copy only allowed fields, so a client can never set "user" or "resume" itself.
const pick = (body = {}) =>
  Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const notFound = (res) => res.status(404).json({ success: false, message: 'Application not found' });

const findOwn = (req) => Application.findOne({ _id: req.params.id, user: req.userId });

export async function create(req, res) {
  const doc = new Application({ ...pick(req.body), user: req.userId });
  await doc.validate(); // validate first so a bad form leaves no orphan file
  if (req.file) doc.resume = await saveResume(req.file);
  try {
    await doc.save();
  } catch (err) {
    await removeResume(doc.resume);
    throw err;
  }
  res.status(201).json({ success: true, data: doc });
}

export async function list(req, res) {
  const filter = { user: req.userId };
  const { search, status } = req.query;
  if (STATUSES.includes(status)) filter.status = status;
  if (typeof search === 'string' && search.trim()) {
    const safe = search.trim().slice(0, 100).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(safe, 'i');
    filter.$or = [{ companyName: regex }, { jobRole: regex }];
  }
  const data = await Application.find(filter).sort({ appliedDate: -1, createdAt: -1 });
  res.json({ success: true, data });
}

export async function stats(req, res) {
  const count = (extra) => Application.countDocuments({ user: req.userId, ...extra });
  const [total, ...counts] = await Promise.all([count(), ...STATUSES.map((status) => count({ status }))]);
  const data = { Total: total };
  STATUSES.forEach((s, i) => (data[s] = counts[i]));
  res.json({ success: true, data });
}

export async function getOne(req, res) {
  const doc = await findOwn(req);
  if (!doc) return notFound(res);
  res.json({ success: true, data: doc });
}

export async function update(req, res) {
  const doc = await findOwn(req);
  if (!doc) return notFound(res);
  doc.set(pick(req.body));
  await doc.save();
  res.json({ success: true, data: doc });
}

export async function remove(req, res) {
  const doc = await Application.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!doc) return notFound(res);
  await removeResume(doc.resume);
  res.json({ success: true, message: 'Deleted' });
}

export async function downloadResume(req, res, next) {
  const doc = await findOwn(req);
  if (!doc) return notFound(res);
  if (!doc.resume) return res.status(404).json({ success: false, message: 'No resume uploaded' });
  res.download(filePath(doc.resume.storedName), doc.resume.originalName, (err) => err && next(err));
}

export async function replaceResume(req, res) {
  const doc = await findOwn(req);
  if (!doc) return notFound(res);
  if (!req.file) return res.status(400).json({ success: false, message: 'Choose a resume file' });

  const old = doc.resume?.toObject();
  doc.resume = await saveResume(req.file);
  try {
    await doc.save();
  } catch (err) {
    await removeResume(doc.resume);
    throw err;
  }
  await removeResume(old); // delete old file only after the database update worked
  res.json({ success: true, data: doc });
}
