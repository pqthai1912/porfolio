# Reproducing the date-filter benchmark

Use an isolated, empty MySQL 8.3 instance on loopback with Performance Schema statement history enabled. Install PyMySQL in a local Python environment. Set BENCH_PORT, BENCH_USER and BENCH_PASSWORD in the environment and run `python measure.py > result.json` in a UTF-8 shell. The account needs permission to create a new schema and read Performance Schema. The script creates e52_date_filter and stops if it exists. It leaves the schema for inspection. Use a fresh instance for another run.

MySQL 8.3.0 on Windows, InnoDB, UTC. Seed 52 generates uniform seconds in 2025 plus six explicit boundary cases and periodic NULLs (1,001 total). The timestamp column uses DATETIME(6). Both queries must return the same sorted IDs on every iteration. The six-row UI illustration is distinct from the 100,000-row measurement.

benchmark.json includes server settings, DDL, EXPLAIN, EXPLAIN ANALYZE, ROWS_EXAMINED, raw client times, medians and nearest-rank p95. The cache was warm from plan inspection and two additional warm-up pairs. Twenty pairs alternate execution order. Timing includes reading all IDs into the local client and excludes sorting and validation. No parallel load was generated. This measurement applies only to this data and machine. It does not reproduce the historical project workload.
