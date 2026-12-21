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
query("CREATE DATABASE e54_latest")
query("USE e54_latest")
ddl="CREATE TABLE events(id INT PRIMARY KEY, building INT NOT NULL, ts DATETIME NOT NULL, INDEX ix_latest(building,ts DESC,id DESC)) ENGINE=InnoDB"
query(ddl)
seed=54
rng=random.Random(seed)
rows=[(1,1,'2025-01-01'),(2,1,'2025-01-01'),(3,2,'2025-02-01')]
for i in range(4,100001):
    rows.append((i,rng.randint(3,1000),datetime.datetime(2025,1,1)+datetime.timedelta(days=rng.randrange(365))))
c.executemany("INSERT INTO events VALUES (%s,%s,%s)",rows)
query("ANALYZE TABLE events")
queries=[
    "SELECT id FROM events e WHERE id=(SELECT id FROM events x WHERE x.building=e.building ORDER BY ts DESC,id DESC LIMIT 1)",
    "WITH r AS (SELECT id, ROW_NUMBER() OVER (PARTITION BY building ORDER BY ts DESC,id DESC) AS rn FROM events) SELECT id FROM r WHERE rn=1"
]
results=[sorted(r['id'] for r in query(q)) for q in queries]
assert results[0]==results[1] and results[0][:2]==[2,3] and len(results[0])==1000
for q in queries:
    assert query("SELECT * FROM ("+q+") z WHERE id IN (SELECT id FROM events WHERE building=1001)")==()
report=dict(server=info,os=platform.system(),cpu=platform.processor(),logical_cpus=os.cpu_count(),utc=datetime.datetime.now(datetime.timezone.utc).isoformat(),ddl=ddl,seed=seed,rows=len(rows),groups=1000,matched=len(results[0]),same_ids=True,timezone='+00:00',method='Local PyMySQL wall time including fetch, two warmups per query, 20 alternating paired runs, nearest-rank p95',plans=[])
for q in queries:
    plan=query("EXPLAIN "+q)
    analyze=query("EXPLAIN ANALYZE "+q)
    query(q)
    examined=query("SELECT ROWS_EXAMINED FROM performance_schema.events_statements_history WHERE THREAD_ID=PS_CURRENT_THREAD_ID() AND SQL_TEXT NOT LIKE 'EXPLAIN%' ORDER BY EVENT_ID DESC LIMIT 1")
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
