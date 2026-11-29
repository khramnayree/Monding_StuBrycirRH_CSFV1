#!/usr/bin/env bash
# Runs the API against a throwaway SQLite database (no MySQL needed) and logs results.
# Usage: bash tests/run_tests.sh
set -u
SRC="$(cd "$(dirname "$0")/.." && pwd)"
T=$(mktemp -d); mkdir -p "$T/api" "$T/config"
cp "$SRC/api/students.php" "$T/api/"
cat > "$T/config/database.php" <<PHP
<?php
\$pdo = new PDO('sqlite:$T/test.db', null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
\$pdo->exec("CREATE TABLE IF NOT EXISTS students (id INTEGER PRIMARY KEY AUTOINCREMENT, first_name TEXT NOT NULL, middle_initial TEXT, last_name TEXT NOT NULL, program TEXT NOT NULL, year_level INTEGER NOT NULL CHECK (year_level BETWEEN 1 AND 4))");
PHP
(cd "$T" && php -S 127.0.0.1:8099 >/dev/null 2>&1 &) ; sleep 1
U=http://127.0.0.1:8099/api/students.php
J='Content-Type: application/json'
t(){ echo; echo "### $1"; shift; curl -s -w '\n[HTTP %{http_code}]\n' "$@"; }
t "1. GET all (empty table)" $U
t "2. POST valid student" -X POST $U -H "$J" -d '{"first_name":"Alyssa","middle_initial":"M","last_name":"Reyes","program":"BSIT","year_level":1}'
t "3. POST second student" -X POST $U -H "$J" -d '{"first_name":"Brian","middle_initial":"","last_name":"Santos","program":"BSCS","year_level":3}'
t "4. GET one (id=1)" "$U?id=1"
t "5. GET missing id=999" "$U?id=999"
t "6. GET bad id=abc" "$U?id=abc"
t "7. POST empty first_name" -X POST $U -H "$J" -d '{"first_name":"","last_name":"Reyes","program":"BSIT","year_level":1}'
t "8. POST program=BSBA, year_level=5" -X POST $U -H "$J" -d '{"first_name":"X","last_name":"Y","program":"BSBA","year_level":5}'
t "9. POST malformed JSON" -X POST $U -H "$J" -d '{bad json'
t "10. PUT update id=1" -X PUT "$U?id=1" -H "$J" -d '{"first_name":"Alyssa","middle_initial":"M","last_name":"Reyes","program":"BSCS","year_level":2}'
t "11. PUT missing id=999" -X PUT "$U?id=999" -H "$J" -d '{"first_name":"A","last_name":"B","program":"BSIT","year_level":1}'
t "12. PUT without id" -X PUT $U -H "$J" -d '{"first_name":"A","last_name":"B","program":"BSIT","year_level":1}'
t "13. Filter ?program=BSCS" "$U?program=BSCS"
t "14. Search ?search=san" "$U?search=san"
t "15. Search with LIKE wildcard ?search=%25 (escaped, matches nothing)" "$U?search=%25"
t "16. Pagination ?limit=1&offset=1" "$U?limit=1&offset=1"
t "17. Invalid limit=0" "$U?limit=0"
t "18. Invalid program filter" "$U?program=BSBA"
t "19. SQL-injection attempt in search" "$U?search=%27%20OR%201%3D1%20--"
t "20. DELETE id=1" -X DELETE "$U?id=1"
t "21. DELETE id=1 again" -X DELETE "$U?id=1"
t "22. DELETE without id" -X DELETE $U
t "23. PATCH (unsupported)" -X PATCH "$U?id=2" -i
t "24. OPTIONS preflight" -X OPTIONS $U -i
t "25. GET all (final state)" $U
pkill -f "php -S 127.0.0.1:8099"; rm -rf "$T"
