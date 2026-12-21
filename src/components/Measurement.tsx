import { useEffect, useState } from "react";
import type { Translate } from "./profile";
const base = import.meta.env.BASE_URL + "e52/";
type Plan = {
  plan: { type: string; key: string; rows: number };
  examined: { ROWS_EXAMINED: number }[];
  median: number;
  p95: number;
  sql: string;
  analyze: Record<string, string>[];
};
type Result = {
  server: { version: string };
  utc: string;
  matched: number;
  rows: number;
  nulls: number;
  seed: number;
  plans: Plan[];
  same_ids: boolean;
};
export function Measurement({ t }: { t: Translate }) {
  const [data, set] = useState<Result | null>(null),
    [error, fail] = useState(false),
    [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    fetch(base + "benchmark.json", { signal: controller.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then((d: Result) => {
        if (
          !d.server?.version ||
          !d.same_ids ||
          d.plans.length !== 2 ||
          !d.plans.every(
            (x) =>
              x.plan.key &&
              x.examined[0]?.ROWS_EXAMINED &&
              x.median > 0 &&
              x.p95 > 0 &&
              x.analyze.length,
          )
        )
          throw Error();
        set(d);
      })
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [attempt]);
  const lang = t("en-US", "ja-JP", "vi-VN");
  const num = (x: number) =>
    x.toLocaleString(lang, { maximumFractionDigits: 3 });
  if (!data)
    return (
      <div className="wide" role="status">
        {error ? (
          <button
            className="link"
            onClick={() => {
              fail(false);
              retry(attempt + 1);
            }}
          >
            {t(
              "Benchmark unavailable · Retry",
              "測定情報を再読込",
              "Chưa tải được số đo · Thử lại",
            )}
          </button>
        ) : (
          t("Loading benchmark…", "読込中…", "Đang tải số đo…")
        )}
      </div>
    );
  const [a, b] = data.plans;
  return (
    <div className="wide measure53">
      <div className="section-bar">
        <h3>{t("Independent benchmark", "独立した測定", "Phép đo độc lập")}</h3>
        <b className="accent">≈ {num(Math.round(a.median / b.median))}×</b>
      </div>
      <small>
        MySQL {data.server.version} · Windows ·{" "}
        {new Date(data.utc).toLocaleDateString(lang)} · {num(data.rows)}{" "}
        {t("synthetic rows", "模擬データ", "dòng giả lập")}
      </small>
      <details className="dateDetail54" open={window.innerWidth > 720}>
        <summary>
          {num(a.median)} → {num(b.median)} ms · {data.matched} IDs
        </summary>
        <div className="benchGrid">
          <div>
            <table>
              <thead>
                <tr>
                  <th>{t("Metric", "指標", "Chỉ số")}</th>
                  <th>DATE()</th>
                  <th>Range</th>
                </tr>
              </thead>
              <tbody>
                {[
                  [
                    t("Access", "アクセス", "Truy cập"),
                    a.plan.type,
                    b.plan.type,
                  ],
                  ["Index", a.plan.key, b.plan.key],
                  [
                    t("Estimate", "推定行数", "Ước tính"),
                    num(a.plan.rows),
                    num(b.plan.rows),
                  ],
                  [
                    t("Examined", "検査行数", "Đã đọc"),
                    num(a.examined[0].ROWS_EXAMINED),
                    num(b.examined[0].ROWS_EXAMINED),
                  ],
                  ["p50 · ms", num(a.median), num(b.median)],
                  ["p95 · ms", num(a.p95), num(b.p95)],
                ].map((row) => (
                  <tr key={row[0]}>
                    {row.map((v, j) => (
                      <td key={j}>{v}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div>
            <b>{t("Rows examined", "検査行数", "Số dòng đã đọc")}</b>
            {data.plans.map((x) => (
              <div key={x.sql}>
                <p>
                  {x.plan.type} · {num(x.examined[0].ROWS_EXAMINED)}
                </p>
                <div className="track53">
                  <span
                    style={{
                      width:
                        (100 * x.examined[0].ROWS_EXAMINED) / data.rows + "%",
                    }}
                  />
                </div>
              </div>
            ))}
            <p className="good">
              ✓ {t("Same IDs", "同一ID", "Cùng tập ID")} · {data.matched}
            </p>
            <small>
              {t(
                "Two warm-ups, 20 paired runs including fetch.",
                "予備2回・取得時間を含む20組の計測。",
                "2 lượt làm nóng, 20 cặp xen kẽ gồm cả nhận dữ liệu.",
              )}
            </small>
          </div>
        </div>
        <details>
          <summary>
            EXPLAIN ANALYZE ·{" "}
            {t("Execution plans", "実行計画", "Kế hoạch thực thi")}
          </summary>
          {data.plans.map((x) => (
            <pre key={x.sql}>
              {x.sql +
                "\n\n" +
                x.analyze.map((r) => Object.values(r).join("\n")).join("\n")}
            </pre>
          ))}
        </details>
        <div className="controls">
          <a className="link" href={base + "benchmark.json"}>
            JSON ↗
          </a>
          <a className="link" href={base + "README.md"}>
            {t("Setup", "手順", "Hướng dẫn")} ↗
          </a>
          <a className="link" download href={base + "measure.py"}>
            {t("Script", "スクリプト", "Mã đo")} ↓
          </a>
        </div>
      </details>
    </div>
  );
}
