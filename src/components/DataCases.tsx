import { useEffect, useState, useMemo } from "react";
import type { Translate } from "./profile";
import type { Config } from "./simulation";
import { failureBatch, stepsFor, importFrames } from "./dataModels";
type Props = {
  t: Translate;
  c: Config;
  step: number;
  update: (p: Partial<Config>) => void;
};
export function ImportDemo({
  t,
  c,
  step,
  update,
  fix,
}: Props & { fix: () => void }) {
  const total = c.rows / 1000;
  const frames = useMemo(() => importFrames(c), [c]);
  const { done, committed, row } = frames[step];
  const failed = row > 0;
  return (
    <div className="split data54">
      <div>
        <h3>
          {t(
            "Import simulator",
            "取り込みシミュレーション",
            "Mô phỏng nhập CSV",
          )}
        </h3>
        <small>
          {t(
            "Synthetic rows · batches of 1,000",
            "架空データ・1,000件ずつ",
            "Dữ liệu giả lập · 1.000 dòng/lô",
          )}
        </small>
        <div className="controls">
          {[50000, 60000, 70000].map((rows) => (
            <button
              key={rows}
              aria-pressed={rows === c.rows}
              onClick={() => update({ rows })}
            >
              {rows / 1000}k
            </button>
          ))}
        </div>
        <div className="controls">
          {["all", "batch"].map((policy, i) => (
            <button
              key={policy}
              aria-pressed={policy === c.policy}
              onClick={() => update({ policy })}
            >
              {i
                ? t("Independent batches", "独立バッチ", "Lô độc lập")
                : t("Dependent rows", "依存関係あり", "Dòng phụ thuộc")}
            </button>
          ))}
        </div>
        <label>
          {t("Type mismatch", "型エラー", "Lỗi kiểu dữ liệu")}{" "}
          <select
            value={c.error}
            onChange={(e) => update({ error: e.target.value })}
          >
            {["first", "middle", "last", "none"].map((v, i) => (
              <option value={v} key={v}>
                {
                  [
                    t("First row", "先頭", "Dòng đầu"),
                    t("Batch 42", "バッチ42", "Lô 42"),
                    t("Last row", "末尾", "Dòng cuối"),
                    t("No error", "エラーなし", "Không lỗi"),
                  ][i]
                }
              </option>
            ))}
          </select>
        </label>
      </div>
      <div>
        <h3>
          {t("Batch", "バッチ", "Lô")} {step} / {total}
        </h3>
        <progress
          aria-label={t("Valid batches", "正常処理", "Lô hợp lệ")}
          max={total}
          value={done}
        />
        <p>
          {t("Valid batches", "正常処理", "Lô hợp lệ")} · {done * 1000} /{" "}
          {c.rows}
        </p>
        <output>
          {t("Saved", "保存済み", "Đã lưu")} · {committed}
        </output>
        {failed ? (
          <div className="callout">
            <b>
              {c.policy === "all"
                ? t("Full rollback", "全件取消", "Hoàn tác toàn bộ")
                : t("Batch rolled back", "バッチ取消", "Hoàn tác lô lỗi")}
            </b>
            <pre>
              import #074 · {step} / {total}
              {"\n"}row {row} · score · invalid_integer{"\n"}N/A → INT ·
              rollback_{c.policy}
            </pre>
            <button onClick={fix}>
              {c.policy === "all"
                ? t("Fix & restart", "修正して再実行", "Sửa và chạy lại")
                : t("Fix & resume", "修正して続行", "Sửa và tiếp tục")}
            </button>
          </div>
        ) : done === total ? (
          <strong>✓ PASS · {committed}</strong>
        ) : null}
        <p>
          {t(
            "On error · dependent / independent",
            "エラー時・全件 / 分割",
            "Khi lỗi · phụ thuộc / độc lập",
          )}{" "}
          {c.error === "none" ? "—" : "0 / " + (failureBatch(c) - 1) * 1000}
        </p>
      </div>
    </div>
  );
}
export function ApiDemo({ c, step, t, update }: Props) {
  const [duplicate, setDuplicate] = useState(false);
  const count = stepsFor(4, c)!,
    finished = step === count,
    ok = finished && c.outcome !== "exhaust";
  return (
    <div className="split data54">
      <div>
        <h3>{t("Request timeline", "リクエスト履歴", "Lịch sử yêu cầu")}</h3>
        <div className="controls">
          {["first", "recover", "exhaust"].map((outcome, i) => (
            <button
              key={i}
              aria-pressed={c.outcome === outcome}
              onClick={() => {
                setDuplicate(false);
                update({ outcome });
              }}
            >
              {
                [
                  t("First try", "初回成功", "Lần đầu"),
                  t("Recover", "復旧", "Phục hồi"),
                  t("Exhaust retries", "上限到達", "Hết lượt"),
                ][i]
              }
            </button>
          ))}
        </div>
        {Array.from({ length: count }, (_, i) => (
          <p className="line54" key={i}>
            {i
              ? t("Retry ", "再試行 ", "Thử lại ") + i
              : t("Initial call", "初回", "Gọi lần đầu")}{" "}
            <b>
              {i >= step
                ? "—"
                : ok && i === count - 1
                  ? "200 OK"
                  : i % 2
                    ? "503"
                    : t("Timeout", "時間切れ", "Quá hạn")}
            </b>
          </p>
        ))}
      </div>
      <div>
        <h3>{t("Simulated event log", "模擬ログ", "Nhật ký mô phỏng")}</h3>
        <output>
          {step} {t(step === 1 ? "call" : "calls", "回", "yêu cầu")} ·{" "}
          {Math.max(0, step - 1)}/3 {t("retries", "再試行", "lần thử lại")}
        </output>
        <pre>
          sync #028 / properties{"\n"}
          {ok
            ? "validated · upsert_once"
            : finished
              ? "retry_exhausted · no write"
              : step
                ? "retry_pending"
                : "idle"}
        </pre>
        <p>
          {t("Updates", "更新", "Cập nhật")} · {Number(ok)}
        </p>
        {ok && (
          <div>
            <button onClick={() => setDuplicate(true)}>
              {t("Repeat response", "応答を再送", "Gửi lại phản hồi")}
            </button>
            {duplicate && (
              <p>
                sync #028 ·{" "}
                {t("Duplicate ignored", "重複を除外", "Bỏ qua bản trùng")}
              </p>
            )}
          </div>
        )}
        {finished && (
          <strong>
            {ok
              ? t("Synced", "同期完了", "Đã đồng bộ")
              : t(
                  "Stopped · snapshot unchanged",
                  "停止・変更なし",
                  "Đã dừng · giữ dữ liệu cũ",
                )}
          </strong>
        )}
      </div>
    </div>
  );
}
type Plan = {
  sql: string;
  median: number;
  p95: number;
  examined: { ROWS_EXAMINED: number }[];
  analyze: { EXPLAIN: string }[];
};
type Report = {
  server: { version: string };
  os: string;
  utc: string;
  matched: number;
  rows: number;
  plans: Plan[];
};
export function Latest({ t, step, c, update }: Props) {
  const [report, set] = useState<Report>(),
    [failed, fail] = useState(false),
    [key, retry] = useState(0);
  const base = import.meta.env.BASE_URL + "e54/latest.";
  useEffect(() => {
    const ac = new AbortController();
    fetch(base + "json", { signal: ac.signal })
      .then((r) => r.json())
      .then((r) => {
        if (!r.same_ids || r.plans?.length !== 2) throw Error();
        set(r);
      })
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [key, base]);
  const groups = [
    [
      [107, 5],
      [108, 5],
    ],
    [[203, 3]],
    c.sample === "empty"
      ? []
      : [
          [305, 9],
          [311, 8],
          [304, 7],
        ],
  ];
  const ids = groups.map((rows) => [
    rows.find(
      ([id, time]) =>
        !rows.some(([other, ts]) => ts > time || (ts === time && other > id)),
    )?.[0],
    rows.slice().sort(([a, x], [b, y]) => y - x || b - a)[0]?.[0],
  ]);
  return (
    <div className="data54">
      <h3>
        {t(
          "Latest event per building",
          "建物ごとの最新イベント",
          "Sự kiện mới nhất mỗi tòa nhà",
        )}
      </h3>
      <p>
        {t(
          "Synthetic example · higher ID wins ties.",
          "架空データ・同時刻は大きいIDを優先。",
          "Ví dụ giả lập · cùng thời điểm chọn ID lớn hơn.",
        )}
      </p>
      <div className="controls">
        {["ties", "empty"].map((sample, i) => (
          <button
            key={sample}
            aria-pressed={sample === c.sample}
            onClick={() => update({ sample })}
          >
            {i
              ? t("Empty group", "空のグループ", "Nhóm rỗng")
              : t("Tied timestamps", "同時刻", "Trùng thời gian")}
          </button>
        ))}
      </div>
      <table>
        <thead>
          <tr>
            <th>ID @ t</th>
            <th>{t("Before", "変更前", "Trước")}</th>
            <th>{t("After", "変更後", "Sau")}</th>
          </tr>
        </thead>
        <tbody>
          {ids.map((pair, i) => (
            <tr key={i}>
              <td>
                {"ABC"[i]} ·{" "}
                {groups[i].map((row) => row.join("@")).join(", ") || "∅"}
              </td>
              {pair.map((x, j) => (
                <td key={j}>{step > i ? (x ?? "∅") : "—"}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <output>
        {step}/3{" "}
        {step === 3 && (ids.every(([a, b]) => a === b) ? "✓ PASS" : "FAIL")}
      </output>
      {failed && (
        <button
          onClick={() => {
            fail(false);
            retry(key + 1);
          }}
        >
          {t(
            "Benchmark unavailable · Retry",
            "取得失敗・再試行",
            "Không tải được · Thử lại",
          )}
        </button>
      )}
      {report && (
        <>
          <h3>
            {t("Independent measurement", "独立した計測", "Phép đo độc lập")} ·
            MySQL {report.server.version}
          </h3>
          <p>
            {report.os} · {report.utc.slice(0, 10)} · {report.rows} →{" "}
            {report.matched} IDs · 20 {t("paired runs", "組", "cặp đo")} ·
            ix_latest
          </p>
          <div className="split">
            {report.plans.map((plan, i) => (
              <div key={i}>
                <b>
                  {i
                    ? "ROW_NUMBER()"
                    : t(
                        "Correlated subquery",
                        "相関サブクエリ",
                        "Truy vấn con tương quan",
                      )}
                </b>
                <pre>{plan.sql}</pre>
                <output>
                  {t("Median", "中央値", "Trung vị")} {plan.median} ms
                </output>
                <p>p95 · {plan.p95} ms</p>
                <small>ROWS_EXAMINED · {plan.examined[0].ROWS_EXAMINED}</small>
                <details>
                  <summary>EXPLAIN ANALYZE</summary>
                  <pre>{plan.analyze[0].EXPLAIN}</pre>
                </details>
              </div>
            ))}
          </div>
          <p>
            {t(
              "Local only. Statement counters can omit reads inside a derived table. See the full plan.",
              "ローカル計測。派生表内の読み取りはカウンタに含まれない場合があります。実行計画を参照。",
              "Đo local. Bộ đếm có thể bỏ qua lượt đọc trong bảng dẫn xuất. Xem kế hoạch thực thi.",
            )}
          </p>
          <a className="link" href={base + "json"} download>
            JSON ↓
          </a>

          <a className="link" href={base + "py"} download>
            Script ↓
          </a>
        </>
      )}
    </div>
  );
}
