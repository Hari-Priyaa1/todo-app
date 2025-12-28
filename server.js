const express = require('express');
const cors = require('cors');
const Database = require('better-sqlite3');

const app = express();
const db = new Database('todos.db');

app.use(cors());
app.use(express.json());

// Create table
db.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    date TEXT NOT NULL,
    completed INTEGER DEFAULT 0
  )
`);

// Get all todos
app.get('/todos', (req, res) => {
  const todos = db.prepare('SELECT * FROM todos ORDER BY date').all();
  res.json(todos);
});

// Add todo
app.post('/todos', (req, res) => {
  const { title, date } = req.body;
  const result = db.prepare('INSERT INTO todos (title, date) VALUES (?, ?)').run(title, date);
  res.json({ id: result.lastInsertRowid, title, date, completed: 0 });
});

// Toggle todo
app.patch('/todos/:id', (req, res) => {
  db.prepare('UPDATE todos SET completed = NOT completed WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

// Delete todo
app.delete('/todos/:id', (req, res) => {
  db.prepare('DELETE FROM todos WHERE id = ?').run(req.params.id);
  res.json({ success: true });
});

app.listen(3001, () => console.log('Server running on http://localhost:3001'));
