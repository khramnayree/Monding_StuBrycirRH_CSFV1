# Student Records API — PHP CRUD with PDO (IT 110)

## Setup
1. Run `sql/schema.sql` in phpMyAdmin or the MySQL client.
2. Edit DB credentials in `config/database.php` (or set DB_HOST, DB_NAME, DB_USER, DB_PASS).
3. (Optional) Import data: `php import_students.php` (needs `students_25.json`; run once on an empty table).
4. Start the server from this folder: `php -S 127.0.0.1:8000`
5. Try: `curl -i http://127.0.0.1:8000/api/students.php`

## Endpoints (`/api/students.php`)
| Method | URL | Result |
|---|---|---|
| GET | `?` | List students. Optional `program`, `search`, `limit` (1-100, default 50), `offset` |
| GET | `?id=1` | One student |
| POST | (JSON body) | Create, 201 |
| PUT | `?id=1` (JSON body, all 5 fields) | Replace editable fields |
| DELETE | `?id=1` | Delete |

## Why prepared statements?
Values are sent to the database separately from the SQL text, so user input can never change the query's structure. This blocks SQL injection (test 19 in `tests/test_log.txt`). Search terms are also bound as parameters, with `%` and `_` escaped.

## Request lifecycle
Request -> set JSON/CORS headers (OPTIONS answered with 204) -> load PDO -> read method and id -> decode and validate JSON for POST/PUT -> prepared statement -> JSON response with status code.

## Testing
`bash tests/run_tests.sh` runs 25 requests (valid, invalid, missing ids, malformed JSON, BSBA/year 5, filter, search, pagination, injection, unsupported method, preflight). Output is in `tests/test_log.txt`. Note: the log was produced against SQLite (no MySQL was available when it was generated); the API code is identical, only the test config differs. Re-run against your MySQL setup and screenshot for your own evidence.

## Notes / design choices
- `middle_initial` empty string is stored as NULL.
- Added `Access-Control-Allow-Origin` (restricted to one origin via `CORS_ORIGIN`); the guide's code sent no such header, so browser clients would have been blocked.
- Exercise D items 14-16 are implemented; 17 (refactor into files) and 18 (auth design) are not.
