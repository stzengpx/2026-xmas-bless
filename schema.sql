CREATE TABLE counts (
    id INTEGER PRIMARY KEY,
    rounds INTEGER NOT NULL CHECK(rounds BETWEEN 1 AND 7),
    blessed INTEGER NOT NULL CHECK(blessed IN (0,1) AND blessed < rounds)
);

CREATE VIEW report AS
SELECT rounds AS "回答題數", COUNT(*) AS "到訪次數",
       SUM(blessed) AS "已領取祝福", SUM(1-blessed) AS "未領取祝福"
FROM counts GROUP BY rounds ORDER BY rounds;
