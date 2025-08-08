import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import db from './db';
import authRoutes from './auth';
import { authenticateToken } from './middleware/authenticate';
import { Devotional } from './types';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use('/auth', authRoutes);

app.get('/', (_req, res) => {
  res.send('Welcome to the Daily Devotionals API');
});

app.get('/api/devotionals', (_req, res) => {
  const devotionals = db
    .prepare('SELECT * FROM devotionals WHERE deleted_at IS NULL')
    .all() as Devotional[];
  res.json(devotionals);
});

app.get('/api/devotionals/:id', (req, res) => {
  const { id } = req.params;
  const devotional = db
    .prepare('SELECT * FROM devotionals WHERE id = ? AND deleted_at IS NULL')
    .get(id) as Devotional;

  if (!devotional) {
    return res.status(404).json({ error: 'Devotional not found' });
  }

  res.json(devotional);
});

app.post('/api/devotionals', authenticateToken, (req, res) => {
  const { verse, content } = req.body;

  if (!verse || !content) {
    return res.status(400).json({ error: 'Verse and content are required' });
  }

  const stmt = db.prepare('INSERT INTO devotionals (verse, content) VALUES (?, ?)');
  const info = stmt.run(verse, content);

  const newDevotional = db
    .prepare('SELECT * FROM devotionals WHERE id = ?')
    .get(info.lastInsertRowid) as Devotional;

  res.status(201).json(newDevotional);
});

app.patch('/api/devotionals/:id', authenticateToken, (req, res) => {
  const { id } = req.params;
  const { verse, content } = req.body;

  const devotional = db
    .prepare('SELECT * FROM devotionals WHERE id = ? AND deleted_at IS NULL')
    .get(id) as Devotional;

  if (!devotional) {
    return res.status(404).json({ error: 'Devotional not found' });
  }

  if (verse) {
    db.prepare('UPDATE devotionals SET verse = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(verse, id);
  }

  if (content) {
    db.prepare('UPDATE devotionals SET content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?').run(content, id);
  }

  const updated = db.prepare('SELECT * FROM devotionals WHERE id = ?').get(id) as Devotional;
  res.json(updated);
});

app.delete('/api/devotionals/:id', authenticateToken, (req, res) => {
  const { id } = req.params;

  const devotional = db
    .prepare('SELECT * FROM devotionals WHERE id = ? AND deleted_at IS NULL')
    .get(id) as Devotional;

  if (!devotional) {
    return res.status(404).json({ error: 'Devotional not found or already deleted' });
  }

  const now = new Date().toISOString();
  db.prepare('UPDATE devotionals SET deleted_at = ? WHERE id = ?').run(now, id);

  res.status(204).send();
});

app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
