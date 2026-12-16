"""Run with PyMySQL on an isolated MySQL 8.3 test instance, in a new schema."""
import os, time, json, statistics, platform, random, datetime
import pymysql

db = pymysql.connect(host='127.0.0.1', port=int(os.environ['BENCH_PORT']),
                     user=os.environ['BENCH_USER'], password=os.getenv('BENCH_PASSWORD',''),
                     autocommit=True, cursorclass=pymysql.cursors.DictCursor)
c=db.cursor()
def query(sql):
    c.execute(sql)
    return c.fetchall()

info=query("SELECT VERSION() version, @@innodb_buffer_pool_size buffer_bytes, @@optimizer_switch optimizer")[0]
query("SET time_zone='+00:00'")
query("CREATE DATABASE e52_date_filter")
query("USE e52_date_filter")
ddl="CREATE TABLE events(id INT PRIMARY KEY, created_at DATETIME(6), INDEX ix_date(created_at)) ENGINE=InnoDB"
query(ddl)
seed=52
rng=random.Random(seed)
rows=[(1,'2025-11-30 23:59:59.999999'),(2,'2025-12-01'),(3,'2025-12-01 12:00'),
      (4,'2025-12-01 23:59:59.999999'),(5,'2025-12-02'),(6,None)]
for i in range(7,100001):
    ts=datetime.datetime(2025,1,1)+datetime.timedelta(seconds=rng.randrange(365*86400))
    rows.append((i, None if i%100==0 else ts))
c.executemany("INSERT INTO events VALUES (%s,%s)",rows)
query("ANALYZE TABLE events")
queries=["SELECT id FROM events WHERE "+p for p in ["DATE(created_at)='2025-12-01'", "created_at >= '2025-12-01' AND created_at < '2025-12-02'"]]
results=[sorted(r['id'] for r in query(q)) for q in queries]
assert results[0]==results[1] and results[0][:3]==[2,3,4]
report=dict(server=info,os=platform.system(),cpu=platform.processor(),logical_cpus=os.cpu_count(),utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),ddl=ddl,seed=seed,rows=len(rows),nulls=sum(v is None for _,v in rows),matched=len(results[0]),same_ids=True,timezone='+00:00',method='Local PyMySQL wall time including fetch, two warmups per query, 20 alternating paired runs, nearest-rank p95',plans=[])
for q in queries:
    plan=query("EXPLAIN "+q)[0]
    analyze=query("EXPLAIN ANALYZE "+q)
    query(q)
    examined=query("SELECT ROWS_EXAMINED FROM performance_schema.events_statements_history WHERE THREAD_ID=PS_CURRENT_THREAD_ID() AND SQL_TEXT LIKE 'SELECT id FROM events WHERE%' ORDER BY EVENT_ID DESC LIMIT 1")
    report['plans'].append(dict(sql=q,plan=plan,analyze=analyze,examined=examined,ms=[]))
for j in range(22):
    for i in ([0,1] if j%2==0 else [1,0]):
        start=time.perf_counter()
        result=query(queries[i])
        elapsed=1000*(time.perf_counter()-start)
        assert sorted(x['id'] for x in result)==results[0]
        if j>=2: report['plans'][i]['ms'].append(round(elapsed,4))
for p in report['plans']:
    p.update(median=round(statistics.median(p['ms']),3),p95=sorted(p['ms'])[18])
print(json.dumps(report,indent=2,default=str))
