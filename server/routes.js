import { Router } from 'express';
import mongoose from 'mongoose';
import { actions, nextProfile } from '../homework/deck.js';
import { requireSession } from './session.js';

const Profile = mongoose.model(
  'Profile',
  new mongoose.Schema({
    _id: String,
    name: String,
    prompt: String,
    topic: String,
    rank: Number,
  }),
);
const Deck = mongoose.model(
  'Deck',
  new mongoose.Schema({
    _id: String,
    revision: { type: Number, default: 0 },
    history: [
      {
        _id: false,
        profileId: String,
        action: { type: String, enum: actions },
      },
    ],
  }),
);
const cards = [
  [
    'linh',
    'Linh',
    'A Sunday with no plans means a train ride to the last stop.',
    'Slow travel',
  ],
  [
    'minh',
    'Minh',
    'I keep a notebook of the best bowls of noodles in every district.',
    'Street food',
  ],
  [
    'an',
    'An',
    'Ask me about the record I found in a bookshop basement.',
    'Vinyl records',
  ],
  [
    'bao',
    'Bao',
    'My ideal first meeting starts before sunrise at the trailhead.',
    'Day hikes',
  ],
  [
    'mai',
    'Mai',
    'I am looking for a partner for the next doubles tournament.',
    'Badminton',
  ],
];

export async function seed() {
  await Profile.bulkWrite(
    cards.map(([id, name, prompt, topic], rank) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { name, prompt, topic, rank } },
        upsert: true,
      },
    })),
  );
}
async function profiles() {
  const rows = await Profile.find().sort({ rank: 1 }).lean();
  return rows.map(({ _id, name, prompt, topic }) => ({
    id: _id,
    name,
    prompt,
    topic,
  }));
}
async function getDeck(id) {
  return Deck.findOneAndUpdate(
    { _id: id },
    { $setOnInsert: { revision: 0, history: [] } },
    { upsert: true, new: true },
  ).lean();
}
function snapshot(deck) {
  return { revision: deck.revision, history: deck.history };
}

export const api = Router();
api.get('/profiles', async (_req, res) => res.json(await profiles()));
api.use(requireSession);
api.get('/deck', async (req, res) =>
  res.json(snapshot(await getDeck(req.sessionId))),
);
api.post('/swipe', async (req, res) => {
  const { action, profileId, revision } = req.body || {};
  if (
    (!actions.includes(action) && action !== 'undo') ||
    !Number.isSafeInteger(revision)
  ) {
    return res.status(400).json({ error: 'Invalid action or revision.' });
  }
  const deck = await getDeck(req.sessionId);
  if (deck.revision !== revision)
    return res
      .status(409)
      .json({ error: 'Deck changed. Review the latest card.' });
  let operation;
  if (action === 'undo') {
    if (!deck.history.length)
      return res.status(409).json({ error: 'There is no swipe to undo.' });
    operation = { $pop: { history: 1 } };
  } else {
    const card = nextProfile(await profiles(), deck.history);
    if (!card || card.id !== profileId)
      return res.status(409).json({ error: 'This card is no longer on top.' });
    operation = { $push: { history: { profileId, action } } };
  }
  const saved = await Deck.findOneAndUpdate(
    { _id: req.sessionId, revision },
    { ...operation, $inc: { revision: 1 } },
    { new: true },
  ).lean();
  if (!saved)
    return res.status(409).json({ error: 'Another tab changed the deck.' });
  res.status(201).json(snapshot(saved));
});
