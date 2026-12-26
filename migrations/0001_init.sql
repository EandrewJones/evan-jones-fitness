CREATE TABLE sessions (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL,
    type TEXT NOT NULL,
    data TEXT NOT NULL
);
CREATE INDEX sessions_date ON sessions (date);

-- One row: settings plus today's unfinished session, as JSON.
CREATE TABLE prefs (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    data TEXT NOT NULL
);
