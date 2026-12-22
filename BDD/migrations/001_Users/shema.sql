CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    discord_id    TEXT NOT NULL UNIQUE,
    guild_id      TEXT NOT NULL,
    registered_at TEXT NOT NULL
);