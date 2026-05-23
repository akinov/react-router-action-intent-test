ALTER TABLE posts ADD COLUMN deleted_at TEXT;

CREATE TABLE post_likes (
  post_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (post_id, user_id),
  FOREIGN KEY (post_id) REFERENCES posts(id)
);

INSERT OR IGNORE INTO post_likes (post_id, user_id)
SELECT id, 1
FROM posts
WHERE likes > 0;

UPDATE posts
SET likes = CASE WHEN likes > 0 THEN 1 ELSE 0 END;

CREATE TABLE replies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  post_id INTEGER NOT NULL,
  parent_reply_id INTEGER,
  body TEXT NOT NULL,
  likes INTEGER NOT NULL DEFAULT 0,
  author_id INTEGER NOT NULL DEFAULT 1,
  deleted_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (post_id) REFERENCES posts(id),
  FOREIGN KEY (parent_reply_id) REFERENCES replies(id)
);

CREATE INDEX idx_replies_post_id_created_at
  ON replies (post_id, created_at, id);

CREATE INDEX idx_replies_parent_reply_id
  ON replies (parent_reply_id);

CREATE TABLE reply_likes (
  reply_id INTEGER NOT NULL,
  user_id INTEGER NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (reply_id, user_id),
  FOREIGN KEY (reply_id) REFERENCES replies(id)
);
