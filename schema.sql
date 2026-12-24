CREATE TABLE visits (
    id TEXT PRIMARY KEY,
    who TEXT NOT NULL,
    rounds INTEGER NOT NULL CHECK(rounds BETWEEN 0 AND 6),
    blessed INTEGER NOT NULL DEFAULT 1 CHECK(blessed IN (0,1) AND blessed <= rounds)
);

CREATE VIEW report AS
SELECT who AS "姓名或暱稱", SUM(rounds) AS "總回合", SUM(blessed) AS "完成次數",
       CASE WHEN MIN(blessed)=1 THEN '是' WHEN MAX(blessed)=0 THEN '否'
            ELSE '部分' END AS "已領取祝福",
       COUNT(*) AS "開始次數"
FROM visits GROUP BY who ORDER BY SUM(rounds) DESC;
