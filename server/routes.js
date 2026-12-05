import { Router } from 'express';
import mongoose from 'mongoose';
import { validateAppeal } from '../homework/tribunal.js';
import { requireSession } from './session.js';

const Case = mongoose.model(
  'Dossier',
  new mongoose.Schema({
    _id: String,
    name: String,
    summary: String,
    evidence: [String],
    imposed: Number,
    reference: Number,
    deadline: Date,
  }),
);
const appealSchema = new mongoose.Schema({
  player: String,
  session: String,
  ground: String,
  statement: String,
  filedAt: Date,
});
appealSchema.index({ player: 1, session: 1 }, { unique: true });
const Appeal = mongoose.model('Appeal', appealSchema);
const cases = [
  {
    _id: 'himass',
    name: 'Himass',
    summary:
      'The replay desk is reviewing whether two camera angles support the same timing call.',
    evidence: ['Observer replay, frames 180–210', 'Round log, checkpoint A'],
    imposed: 30,
    reference: 10,
  },
  {
    _id: 'tanvuu',
    name: 'TanVuu',
    summary:
      'The panel is comparing a communication delay with the timing allowance in the practice rules.',
    evidence: ['Practice voice transcript', 'Referee timing sheet'],
    imposed: 14,
    reference: 7,
  },
];
export async function seed() {
  await Appeal.init();
  const deadline = new Date(Date.now() + 72 * 3600000);
  await Case.bulkWrite(
    cases.map((c) => ({
      updateOne: {
        filter: { _id: c._id },
        update: { $setOnInsert: { ...c, deadline } },
        upsert: true,
      },
    })),
  );
}
function receipt(appeal) {
  return appeal
    ? {
        id: appeal._id.toString(),
        filedAt: appeal.filedAt,
        ground: appeal.ground,
      }
    : null;
}
export const api = Router();
api.get('/time', (_req, res) => res.json({ now: Date.now() }));
api.use(requireSession);
api.get('/dossiers/:id', async (req, res) => {
  const dossier = await Case.findById(req.params.id).lean();
  if (!dossier) return res.status(404).json({ error: 'Dossier unavailable.' });
  const previous = await Appeal.findOne({
    player: dossier._id,
    session: req.sessionId,
  }).lean();
  res.json({ dossier, receipt: receipt(previous), now: Date.now() });
});
api.post('/dossiers/:id/appeals', async (req, res) => {
  const dossier = await Case.findById(req.params.id).lean();
  if (!dossier) return res.status(404).json({ error: 'Dossier unavailable.' });
  const key = { session: req.sessionId, player: dossier._id };
  const previous = await Appeal.findOne(key).lean();
  if (previous) return res.json(receipt(previous));
  if (Date.now() >= dossier.deadline.getTime())
    return res.status(410).json({ error: 'The filing window has closed.' });
  const errors = validateAppeal(req.body);
  if (Object.keys(errors).length)
    return res.status(400).json({ error: Object.values(errors).join(' ') });
  try {
    const saved = await Appeal.create({
      ...key,
      ground: req.body.ground,
      statement: req.body.statement.trim(),
      filedAt: new Date(),
    });
    res.status(201).json(receipt(saved));
  } catch (err) {
    if (err.code !== 11000) throw err;
    res.json(receipt(await Appeal.findOne(key).lean()));
  }
});
