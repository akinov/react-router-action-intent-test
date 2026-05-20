CREATE TABLE posts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0,
  author_id INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

INSERT INTO posts (title, body, likes, author_id) VALUES
  ('First Post', 'Hello from user 1', 0, 1),
  ('Second Post', 'Another post for testing', 2, 1),
  ('Third Post', 'Technical verification post', 5, 1);
