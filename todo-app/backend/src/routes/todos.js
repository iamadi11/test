import { Router } from 'express';
import { generateTodos } from '../utils/seedTodos.js';

const router = Router();
let todos = [];
let nextId = 1;
let seeded = false;

router.get('/', (req, res) => {
  if (!seeded) {
    todos = generateTodos(10000);
    nextId = todos.length + 1;
    seeded = true;
  }

  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 100);
  const after = req.query.after != null ? Number(req.query.after) : null;
  const before = req.query.before != null ? Number(req.query.before) : null;

  let start = 0;
  let end = limit;

  if (after != null) {
    const idx = todos.findIndex((t) => t.id === after);
    start = idx === -1 ? 0 : idx + 1;
    end = start + limit;
  } else if (before != null) {
    const idx = todos.findIndex((t) => t.id === before);
    end = idx === -1 ? limit : idx;
    start = Math.max(0, end - limit);
  }

  const data = todos.slice(start, end);
  const prevCursor = start > 0 ? data[0]?.id ?? null : null;
  const nextCursor = end < todos.length ? data[data.length - 1]?.id ?? null : null;

  res.json({
    data,
    nextCursor,
    prevCursor,
    hasNext: end < todos.length,
    hasPrev: start > 0,
  });
});

router.post('/', (req, res) => {
  const { title } = req.body;
  if (!title?.trim()) {
    return res.status(400).json({ error: 'title is required' });
  }
  const todo = { id: nextId++, title: title.trim(), status: 'PENDING' };
  todos.unshift(todo);
  res.status(201).json(todo);
});

router.patch('/:id', (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);
  if (!todo) return res.status(404).json({ error: 'not found' });

  const { title } = req.body;
  if (!title?.trim()) {
    return res.status(400).json({ error: 'title is required' });
  }
  todo.title = title.trim();
  res.json(todo);
});

router.patch('/:id/status', (req, res) => {
  const id = Number(req.params.id);
  const todo = todos.find((t) => t.id === id);
  if (!todo) return res.status(404).json({ error: 'not found' });

  const { status } = req.body;
  if (status !== 'PENDING' && status !== 'DONE') {
    return res.status(400).json({ error: 'status must be PENDING or DONE' });
  }
  todo.status = status;
  res.json(todo);
});

router.delete('/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = todos.findIndex((t) => t.id === id);
  if (index === -1) return res.status(404).json({ error: 'not found' });
  todos.splice(index, 1);
  res.status(204).end();
});

export default router;
