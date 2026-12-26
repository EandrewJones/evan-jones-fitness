-- Accounts: everything so far belongs to the owner.
CREATE TABLE users (
    name TEXT PRIMARY KEY,
    salt TEXT NOT NULL,
    hash TEXT NOT NULL
);

CREATE TABLE new_sessions (
    user TEXT NOT NULL,
    id TEXT NOT NULL,
    date TEXT NOT NULL,
    type TEXT NOT NULL,
    data TEXT NOT NULL,
    PRIMARY KEY (user, id)
);
INSERT INTO new_sessions SELECT 'evan', id, date, type, data FROM sessions ORDER BY rowid;
DROP TABLE sessions;
ALTER TABLE new_sessions RENAME TO sessions;
CREATE INDEX sessions_date ON sessions (user, date);

CREATE TABLE new_prefs (
    user TEXT PRIMARY KEY,
    data TEXT NOT NULL
);
INSERT INTO new_prefs SELECT 'evan', json_set(data, '$.knee', json('true')) FROM prefs;
DROP TABLE prefs;
ALTER TABLE new_prefs RENAME TO prefs;

ALTER TABLE push_subscriptions ADD COLUMN user TEXT NOT NULL DEFAULT 'evan';

CREATE TABLE new_nudges_sent (
    user TEXT NOT NULL,
    date TEXT NOT NULL,
    kind TEXT NOT NULL,
    PRIMARY KEY (user, date, kind)
);
INSERT INTO new_nudges_sent SELECT 'evan', date, kind FROM nudges_sent;
DROP TABLE nudges_sent;
ALTER TABLE new_nudges_sent RENAME TO nudges_sent;
