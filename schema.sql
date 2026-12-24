CREATE TABLE counts (
    id INTEGER PRIMARY KEY,
    rounds INTEGER NOT NULL CHECK(rounds BETWEEN 1 AND 7),
    blessed INTEGER NOT NULL CHECK(blessed IN (0,1) AND blessed < rounds),
    created_at INTEGER
);

CREATE TRIGGER counts_created_at AFTER INSERT ON counts
WHEN NEW.created_at IS NULL
BEGIN
    UPDATE counts SET created_at = unixepoch() WHERE id = NEW.id;
END;

CREATE VIEW report_summary AS
SELECT rounds AS "回答題數", COUNT(*) AS "到訪次數",
       SUM(blessed) AS "已領取祝福", SUM(1-blessed) AS "未領取祝福"
FROM counts GROUP BY rounds ORDER BY rounds;

CREATE VIEW report AS
SELECT rounds AS "回答題數", COUNT(*) AS "到訪次數",
       SUM(blessed) AS "已領取祝福", SUM(1-blessed) AS "未領取祝福",
       COALESCE(datetime(created_at, 'unixepoch', '+8 hours'), '未知') AS "建立的日期時間utc+8"
FROM counts GROUP BY rounds, created_at ORDER BY created_at DESC, rounds;

