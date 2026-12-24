CREATE TABLE visits (
    id TEXT PRIMARY KEY,
    who TEXT NOT NULL,
    rounds INTEGER NOT NULL CHECK(rounds BETWEEN 1 AND 6)
);

CREATE VIEW report AS
SELECT who AS "姓名或暱稱", sum(rounds) AS "總回合", count(*) AS "完成次數"
FROM visits GROUP BY who ORDER BY sum(rounds) DESC;
