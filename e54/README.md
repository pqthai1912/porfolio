# Latest event per building

This independent MySQL exercise uses synthetic records. The historical project result is separate. No client data or company SQL is included.

## Reproduce the measurement

Use an isolated MySQL 8.3 instance on 127.0.0.1 with Performance Schema statement history enabled. Use Python 3 and PyMySQL. Supply BENCH_PORT, BENCH_USER and BENCH_PASSWORD through the local environment. The account needs access to create the new e54_latest schema and query performance_schema.events_statements_history.

Run `python latest.py > run.json` with UTF-8 output. The script refuses to reuse an existing schema. For a repeat run, use a fresh isolated instance. It never deletes a database.

## Validation

Seed 54 generates 100,000 records across 1,000 buildings. Both queries choose the highest ID for events tied on timestamp. The first two groups cover a tie and a singleton. Building 1001 is absent. During every repetition the sorted IDs must match.

## Interpretation

The timer includes local query execution and result transfer, excluding the comparison. Each query runs twice for warm-up, then 20 times in alternating order. Median is the mean of the two middle observations and p95 is the 19th smallest value. The JSON keeps raw milliseconds and EXPLAIN ANALYZE output for each plan.

ROWS_EXAMINED is the statement-level counter. For the window query it reports 1,000, although the plan reads and ranks all 100,000 input rows before filtering. Do not infer physical I/O from this counter. Latency depends on indexing, group size, cache state, hardware and concurrent workloads.