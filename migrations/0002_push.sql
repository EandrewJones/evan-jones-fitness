CREATE TABLE push_subscriptions (
    endpoint TEXT PRIMARY KEY,
    p256dh TEXT NOT NULL,
    auth TEXT NOT NULL
);

-- One row per notification sent, so none goes out twice.
CREATE TABLE nudges_sent (
    date TEXT NOT NULL,
    kind TEXT NOT NULL,
    PRIMARY KEY (date, kind)
);
