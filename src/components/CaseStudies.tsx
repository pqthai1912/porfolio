import { useEffect, useState } from "react";
import { FiArrowRight, FiLink2 } from "react-icons/fi";
import { caseIds, type Project, type Translate } from "./profile";
import {
  config,
  queueFrames,
  transact,
  strategies,
  compareDay,
  verifyDelivery,
  type Config,
} from "./simulation";
const base = import.meta.env.BASE_URL + "e52/";
const sqlRows = compareDay();
function SQL({ t, step }: { t: Translate; step: number }) {
  const yes = t("Included", "対象", "Giữ"),
    no = t("Excluded", "対象外", "Loại");
  return (
    <div className="split">
      <div>
        <h3>
          {t(
            "Date filter · 6 synthetic rows",
            "日付条件・サンプル6件",
            "Lọc ngày · 6 dòng mẫu",
          )}
        </h3>
        <p>
          {t(
            "Compare row IDs for a single calendar day. The project result above was not remeasured.",
            "1日分のIDを比較します。上記の実績は再計測していません。",
            "Đối chiếu ID trong một ngày. Kết quả dự án ở trên chưa được đo lại.",
          )}
        </p>
        <b>{t("Before", "変更前", "Trước")}</b>
        <pre>DATE(created_at) = '2025-12-01'</pre>
        <b>{t("After", "変更後", "Sau")}</b>
        <pre>{"created_at >= '2025-12-01'\nAND created_at < '2025-12-02'"}</pre>
      </div>
      <div>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>{t("Time", "時刻", "Thời điểm")}</th>
              <th>{t("Before", "前", "Trước")}</th>
              <th>{t("After", "後", "Sau")}</th>
            </tr>
          </thead>
          <tbody>
            {sqlRows.map((r) => (
              <tr key={r.id} className={step === r.id ? "highlight" : ""}>
                <td>{r.id}</td>
                <td>{r.time?.slice(5) ?? "NULL"}</td>
                <td>{step >= r.id ? (r.before ? yes : no) : "—"}</td>
                <td>{step >= r.id ? (r.after ? yes : no) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <output>
          {step < 6 ? (
            step + " / 6"
          ) : (
            <>
              {sqlRows.every((r) => r.match) ? "✓ PASS" : "FAIL"} · IDs{" "}
              {sqlRows
                .filter((r) => r.after)
                .map((r) => r.id)
                .join(", ")}{" "}
              · {sqlRows.filter((row) => row.after).length} / {sqlRows.length}
            </>
          )}
        </output>
      </div>
      <details className="wide">
        <summary>
          MySQL 8.3 ·{" "}
          {t("Independent benchmark", "独立した測定", "Phép đo độc lập")} ·
          {t("Rows examined", "検査行数", "Số dòng đọc")} 100,000 → 258
        </summary>
        <p>
          {t(
            "Windows · 16 Dec 2026 · 100,000 synthetic rows. Both queries returned the same 258 IDs. Two warmups and 20 paired runs including client fetch.",
            "Windows・2026年12月16日。模擬10万件から同一の258件を取得。予備2回、取得時間を含む20回の比較。",
            "Windows · 16/12/2026 · 100.000 dòng giả lập. Cùng 258 ID sau 2 lượt làm nóng và 20 lượt đo mỗi truy vấn, tính cả thời gian nhận dữ liệu.",
          )}
        </p>
        <table>
          <thead>
            <tr>
              <th>ix_date</th>
              <th>{t("Examined", "検査行", "Dòng đọc")}</th>
              <th>p50</th>
              <th>p95</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>index</td>
              <td>100,000</td>
              <td>22.577 ms</td>
              <td>22.921 ms</td>
            </tr>
            <tr>
              <td>range</td>
              <td>258</td>
              <td>1.127 ms</td>
              <td>1.230 ms</td>
            </tr>
          </tbody>
        </table>
        <a
          className="link"
          href={base + "benchmark.json"}
          target="_blank"
          rel="noreferrer"
        >
          EXPLAIN ANALYZE · JSON ↗
        </a>{" "}
        ·{" "}
        <a className="link" href={base + "measure.py"} download>
          {t("Reproduce", "測定スクリプト", "Tải script đo")}
        </a>
      </details>
    </div>
  );
}
type ViewProps = {
  t: Translate;
  c: Config;
  step: number;
  update: (p: Partial<Config>) => void;
};
function Queue({
  t,
  c,
  step,
  update,
  duplicate,
  send,
}: ViewProps & { duplicate: boolean; send: () => void }) {
  const f = queueFrames(c, duplicate ? ["Q-042", "Q-042"] : ["Q-042"])[step],
    pct = Math.round((f.pages / c.pages) * 100);
  const labels = {
    dispatch: t("Dispatch", "投入", "Gửi việc"),
    processing: t("Processing", "処理中", "Xử lý"),
    saving: t("Saving", "保存", "Lưu"),
    notifying: t("Notifying", "通知", "Thông báo"),
    completed: t("Completed", "完了", "Hoàn tất"),
    failed: t("Failed", "失敗", "Lỗi"),
    retrying: t("Retrying", "再試行", "Thử lại"),
  };
  const phase =
    f.stage === "failed"
      ? c.fault === "notify"
        ? "notifying"
        : c.fault === "save"
          ? "saving"
          : "processing"
      : f.stage;
  return (
    <div className="queue">
      <div className="controls">
        <label>
          {t("Pages", "ページ", "Số trang")}{" "}
          <select
            value={c.pages}
            onChange={(e) => update({ pages: +e.target.value })}
          >
            {[60, 237, 500].map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          {t("Simulate failure", "障害の例", "Giả lập lỗi")}{" "}
          <select
            value={c.fault}
            onChange={(e) => update({ fault: e.target.value })}
          >
            {["none", "worker", "save", "notify", "always"].map((v, i) => (
              <option key={v} value={v}>
                {
                  [
                    t("Off", "なし", "Tắt"),
                    labels.processing,
                    labels.saving,
                    labels.notifying,
                    t("Every attempt", "毎回", "Mọi lần"),
                  ][i]
                }
              </option>
            ))}
          </select>
        </label>
        <b>
          Q-042 · {t("Attempt", "試行", "Lần")} {f.attempt}/3
        </b>
      </div>
      <div className="stages">
        {(
          [
            "dispatch",
            "processing",
            "saving",
            "notifying",
            "completed",
          ] as const
        ).map((s) => (
          <span key={s} className={phase === s ? "highlight" : ""}>
            {labels[s]}
          </span>
        ))}
      </div>
      <h3 className={f.stage === "failed" ? "bad" : ""}>
        {labels[f.stage]} · {f.pages} / {c.pages} · {pct}%
      </h3>
      <progress aria-label={labels[f.stage]} max={c.pages} value={f.pages} />
      <div className="controls">
        <label>
          {t("Recovery", "復旧方法", "Khôi phục")}{" "}
          <select
            value={c.recovery}
            disabled={
              (f.attempt > 1 && f.stage !== "failed") || c.fault === "notify"
            }
            onChange={(e) => update({ recovery: e.target.value })}
          >
            <option value="checkpoint">
              {t("From checkpoint", "保存地点から", "Từ điểm lưu")}
            </option>
            <option value="restart">
              {t("Restart job", "最初から", "Chạy từ đầu")}
            </option>
            <option value="item">
              {t("Retry failed item", "失敗分のみ", "Chỉ phần lỗi")}
            </option>
          </select>
        </label>
        <button className="link" disabled={!step} onClick={send}>
          {t("Duplicate job", "重複投入", "Gửi trùng")}
        </button>
      </div>
      <p>
        {c.fault === "notify"
          ? t(
              "Retry only the notification after saving.",
              "保存後は通知のみ再試行。",
              "Sau khi lưu chỉ gửi lại thông báo.",
            )
          : c.recovery === "item"
            ? t(
                "Keep successful items and rerun the failed batch item.",
                "成功分を保持し失敗分のみ再実行。",
                "Giữ phần đã xong, chỉ chạy lại phần lỗi.",
              )
            : c.recovery === "restart"
              ? t(
                  "Discard partial work and start at page one.",
                  "先頭からやり直します。",
                  "Bỏ phần dở và chạy từ trang đầu.",
                )
              : t(
                  "Resume after the last saved page.",
                  "保存済みの次のページから再開。",
                  "Tiếp tục sau trang đã lưu gần nhất.",
                )}
      </p>
      <output>
        {t("Files", "ファイル", "Tệp")} {f.files} ·{" "}
        {t("Notifications", "通知", "Thông báo")} {f.notifications}{" "}
        {duplicate &&
          t(
            "· Duplicate ignored",
            "・重複を除外",
            "· Đã bỏ qua bản trùng",
          )}{" "}
        ·{" "}
        {f.stage === "completed"
          ? verifyDelivery(f.files, f.notifications)
            ? t(
                "✓ PASS · PDF ready",
                "✓ PASS · PDF 作成完了",
                "✓ PASS · Đã tạo PDF",
              )
            : "FAIL"
          : f.stage === "failed" && f.attempt === 3
            ? "FAIL"
            : t("Pending", "未完了", "Đang chờ")}
      </output>
    </div>
  );
}
function Stock({ c, t, step, update }: ViewProps) {
  const r = transact(c, c.strategy),
    mode = strategies.indexOf(c.strategy);
  const names = [
    t("No lock", "ロックなし", "Không khóa"),
    t("Optimistic", "楽観ロック", "Khóa lạc quan"),
    t("Pessimistic", "悲観ロック", "Khóa bi quan"),
  ];
  const [invalid, setInvalid] = useState("");
  const presets = [
    [20, 7, 5],
    [6, 7, 5],
    [12, 7, 5],
    [20, 7, 5],
    [10, 7, 5],
    [4, 7, 5],
  ];
  const done = step === (r.conflict ? 5 : 3);
  const wait = t("Wait", "待機", "Chờ"),
    read = t("Read", "読取", "Đọc"),
    deny = t("Rejected", "拒否", "Từ chối");
  const timeline = [
    [
      read + " " + c.stock + " v1",
      c.stock + " v1",
      mode === 2 ? wait : read + " " + c.stock + " v1",
    ],
    [
      r.ok ? "COMMIT " + r.remaining : deny,
      r.remaining + " v" + (r.ok ? 2 : 1),
      mode === 2 ? read + " " + r.remaining : "—",
    ],
    [
      "—",
      r.conflict
        ? r.remaining + " v2"
        : r.final + " v" + (1 + Number(r.ok) + Number(r.accepted)),
      r.conflict
        ? r.initial -
          r.y +
          " · v1 ≠ v2 · ROLLBACK · " +
          t("Retry required", "再試行が必要", "Cần thử lại")
        : r.accepted
          ? "COMMIT " + r.final
          : deny,
    ],
    ["—", r.remaining + " v2", read + " " + r.remaining + " v2"],
    [
      "—",
      r.final + " v" + (r.accepted ? 3 : 2),
      r.accepted ? "COMMIT " + r.final : deny,
    ],
  ];
  return (
    <div className="stock52">
      <div className="controls">
        {(["stock", "a", "b"] as const).map((k) => (
          <label key={k}>
            {k === "stock"
              ? t("Stock", "初期在庫", "Tồn kho")
              : k.toUpperCase()}{" "}
            <input
              type="number"
              min={k === "stock" ? 0 : 1}
              max="9999"
              required
              value={c[k]}
              onChange={(e) => {
                if (!e.target.validity.valid) {
                  setInvalid(
                    t(
                      "Enter a whole number within range (stock 0–9999, orders 1–9999).",
                      "在庫は0〜9999、注文は1〜9999の整数です。",
                      "Nhập số nguyên, tồn 0–9999, đơn 1–9999.",
                    ),
                  );
                  return;
                }
                setInvalid("");
                update({ [k]: +e.target.value });
              }}
            />
          </label>
        ))}
        <select
          aria-label={t("Order", "順番", "Thứ tự")}
          value={c.order}
          onChange={(e) => update({ order: e.target.value })}
        >
          <option value="ab">A → B</option>
          <option value="ba">B → A</option>
        </select>
        <select
          aria-label={t("Presets", "シナリオ", "Kịch bản")}
          value=""
          onChange={(e) => {
            const n = +e.target.value,
              [stock, a, b] = presets[n];
            setInvalid("");
            update({
              stock,
              a,
              b,
              strategy:
                n === 4 ? "none" : n === 3 ? "optimistic" : "pessimistic",
              order: "ab",
            });
          }}
        >
          <option value="" disabled>
            {t("Presets", "シナリオ", "Kịch bản")}
          </option>
          {[
            t("Both succeed", "両方成功", "Cả hai thành công"),
            t("Insufficient", "在庫不足", "Thiếu hàng"),
            t("Exact depletion", "在庫ゼロ", "Vừa hết"),
            t("Conflict", "競合", "Xung đột"),
            t("Oversold", "過剰販売", "Bán vượt"),
            t("Both rejected", "両方拒否", "Từ chối cả hai"),
          ].map((x, i) => (
            <option value={i} key={x}>
              {x}
            </option>
          ))}
        </select>
      </div>
      {invalid && <p role="alert">{invalid}</p>}
      <div className="compare">
        {strategies.map((s, i) => {
          const z = transact(c, s);
          return (
            <button
              key={s}
              aria-pressed={s === c.strategy}
              onClick={() => update({ strategy: s })}
            >
              <b>{names[i]}</b>
              <span>
                DB {z.final} · {t("Balance", "残数", "Số dư")} {z.balance}
              </span>
              <span className={z.pass ? "good" : "bad"}>
                {z.pass
                  ? "✓ PASS"
                  : "FAIL · " + t("Lost update", "更新の消失", "Mất cập nhật")}
              </span>
            </button>
          );
        })}
      </div>
      <h3>
        {names[mode]} ·{" "}
        {t("Simulated timeline", "処理の流れ（例）", "Tiến trình mô phỏng")}
      </h3>
      <table>
        <thead>
          <tr>
            <th>ms</th>
            <th>{r.first}</th>
            <th>DB</th>
            <th>{r.second}</th>
          </tr>
        </thead>
        <tbody>
          {timeline.slice(0, step).map((row, i) => (
            <tr key={i}>
              <td>{i * 10}</td>
              {row.map((x, j) => (
                <td key={j} data-lane={[r.first, "DB", r.second][j]}>
                  {x}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <output>
        {done ? (
          <>
            {r.conflict &&
              t("Retry complete · ", "再試行完了 · ", "Đã thử lại · ")}
            DB <strong>{r.final}</strong> ·{" "}
            {t("Confirmed", "確定", "Đã xác nhận")} {r.units} ·{" "}
            {t("Oversold", "過剰販売", "Bán vượt")} {r.oversold} · Δ {r.delta} ·{" "}
            <span className={r.pass ? "good" : "bad"}>
              {r.pass ? "PASS" : "FAIL"}
            </span>
          </>
        ) : (
          t(
            "Select a strategy and follow the writes.",
            "方式を選び更新を追跡します。",
            "Chọn cách khóa để xem từng lần ghi.",
          )
        )}
      </output>
    </div>
  );
}
function Simulation({
  index,
  item,
  t,
}: {
  index: number;
  item: Project;
  t: Translate;
}) {
  const q = new URLSearchParams(location.search);
  const initial = q.get("case") === caseIds[index] ? q : new URLSearchParams();
  const [c, set] = useState(() => config(initial));
  const frames = queueFrames(c),
    r = transact(c, c.strategy);
  const max = [6, frames.length - 1, r.conflict ? 5 : 3][index];
  const [step, move] = useState(() =>
    initial.get("step") === "conflict" && index === 2 && r.conflict
      ? 3
      : Math.min(
          max,
          Math.max(0, Math.floor(Number(initial.get("step")) || 0)),
        ),
  );
  const [playing, play] = useState(false),
    [duplicate, send] = useState(initial.get("duplicate") === "1"),
    [shared, share] = useState("");
  const [code, showCode] = useState(initial.get("tab") === "code");
  const failed = index === 1 && frames[step].stage === "failed",
    conflict = index === 2 && step === 3 && r.conflict;
  const end = step === max,
    blocked = !end && (failed || conflict);
  useEffect(() => {
    if (!playing || end || blocked) return;
    const id = setTimeout(
      () => move((s) => s + 1),
      (index === 1 ? 125 : 550) / c.speed,
    );
    return () => clearTimeout(id);
  }, [step, playing, end, blocked, index, c.speed]);
  function reset() {
    play(false);
    move(0);
    send(false);
    share("");
  }
  function update(p: Partial<Config>) {
    if (p.recovery && failed) {
      const n = frames[step].attempt;
      move(
        queueFrames({ ...c, ...p }).findIndex(
          (x) => x.stage === "failed" && x.attempt === n,
        ),
      );
    } else if (!p.speed) reset();
    set({ ...c, ...p });
  }
  useEffect(() => {
    const stop = () => play(false);
    window.addEventListener("portfolio-navigate", stop);
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("portfolio-navigate", stop);
      window.removeEventListener("pagehide", stop);
    };
  }, []);
  function advance() {
    if (end) {
      reset();
      play(true);
    } else if (blocked) {
      move(step + 1);
      play(true);
    } else play(!playing);
  }
  const props = { c, step, t, update };
  return (
    <article className="playground panel" id="simulation" tabIndex={-1}>
      <div className="section-bar">
        <b>
          {t("Project outcome", "業務実績", "Kết quả dự án")} · {item.result}{" "}
          {index === 0 ? "· 6,000×" : index === 1 ? "· POST 30 s" : ""}
        </b>
        <button
          className="link"
          onClick={async () => {
            const u = new URL(location.href);
            u.search = new URLSearchParams({
              view: q.get("view") || "recruiter",
              lang: t("en", "ja", "vi"),
              case: caseIds[index],
              tab: code ? "code" : "compare",
              step: String(step),
              duplicate: duplicate ? "1" : "0",
              ...Object.fromEntries(
                Object.entries(c).map(([k, v]) => [k, String(v)]),
              ),
            }).toString();
            u.hash = "simulation";
            try {
              await navigator.clipboard.writeText(u.href);
              share("✓");
            } catch {
              share(u.href);
            }
          }}
        >
          <FiLink2 /> {t("Copy link", "リンクをコピー", "Sao chép link")}{" "}
          {shared}
        </button>
      </div>
      <details>
        <summary>
          {item.title} · {item.stack}
        </summary>
        <p>{item.detail}</p>
      </details>
      <div className="controls playback">
        <b>{t("Simulation", "シミュレーション", "Mô phỏng")}</b>
        <button
          disabled={!step}
          onClick={() => {
            play(false);
            move(step - 1);
          }}
        >
          ‹ {t("Previous", "前へ", "Trước")}
        </button>
        <button className="gold" onClick={advance}>
          {end
            ? t("Replay", "再生", "Chạy lại")
            : failed
              ? t("Retry job", "再試行", "Thử lại tác vụ")
              : conflict
                ? t("Retry ", "再試行 ", "Thử lại ") + r.second
                : playing
                  ? t("Pause", "一時停止", "Tạm dừng")
                  : step
                    ? t("Resume", "再開", "Tiếp tục")
                    : t("Run simulation", "開始", "Chạy mô phỏng")}
        </button>
        <button
          disabled={end || blocked}
          onClick={() => {
            play(false);
            move(step + 1);
          }}
        >
          {t("Next", "次へ", "Tiếp")} ›
        </button>
        <button onClick={reset}>{t("Reset", "リセット", "Đặt lại")}</button>
        <select
          aria-label={t("Speed", "速度", "Tốc độ")}
          value={c.speed}
          onChange={(e) => update({ speed: +e.target.value })}
        >
          {[0.5, 1, 2].map((v) => (
            <option key={v} value={v}>
              {v}×
            </option>
          ))}
        </select>
        <button aria-expanded={code} onClick={() => showCode(!code)}>
          {t("Sample code", "コード例", "Mã mẫu")} {code ? "−" : "+"}
        </button>
      </div>
      {index !== 1 && (
        <progress aria-label={item.name} value={step} max={max} />
      )}
      {index === 0 ? (
        <SQL step={step} t={t} />
      ) : index === 1 ? (
        <Queue {...props} duplicate={duplicate} send={() => send(true)} />
      ) : (
        <Stock {...props} />
      )}
      {code && (
        <aside>
          <pre>
            {
              [
                "-- Exclude next midnight\nSELECT id FROM events WHERE created_at >= '2025-12-01' AND created_at < '2025-12-02';",
                "// Publish only after durable storage\n$exports->storeOnce($jobId, $pdf);\n$notifications->sendOnce($jobId);",
                "// Retry after a version mismatch\nUPDATE stock SET qty = qty - :amount, version = version + 1\nWHERE id = :id AND version = :expected AND qty >= :minimum;",
              ][index]
            }
          </pre>
          <p>
            {
              [
                t(
                  "The range can use a date index. Check the actual plan.",
                  "範囲検索のインデックス利用は実行計画で確認します。",
                  "Xem kế hoạch thực thi để biết cách dùng chỉ mục.",
                ),
                t(
                  "Pseudocode. Use a stable job key for each side effect.",
                  "疑似コード。保存と通知に同じジョブIDを使います。",
                  "Mã giả. Dùng cùng mã tác vụ để tránh lưu và gửi trùng.",
                ),
                t(
                  "Use the order quantity for both parameters. Recheck version and quantity if no row changed.",
                  "注文数を両方に指定し、更新0件なら版と在庫を再確認。",
                  "Dùng cùng lượng đặt cho hai tham số. Nếu không có dòng cập nhật, đọc lại phiên bản và tồn.",
                ),
              ][index]
            }
          </p>
        </aside>
      )}
    </article>
  );
}
export function CaseStudies({
  projects,
  t,
  index,
  select,
}: {
  projects: Project[];
  t: Translate;
  index: number | null;
  select: (n: number | null) => void;
}) {
  return (
    <section id="projects">
      <div className="section-bar">
        <h2>
          {t("Technical evidence", "技術課題と解決事例", "Bài toán kỹ thuật")}
        </h2>
        {index !== null && (
          <button className="link" onClick={() => select(null)}>
            {t("Collapse", "閉じる", "Thu gọn")} ↑
          </button>
        )}
      </div>
      <div className="cases">
        {projects.map((item, i) => (
          <button
            key={i}
            className="panel case"
            aria-pressed={index === i}
            aria-expanded={index === i}
            onClick={() => select(i)}
          >
            <FiArrowRight className="arrow" />
            <span className={"case-art art-" + i} />
            <span>
              <strong>{item.name}</strong>
              <small>{item.result}</small>
              <span className="try">
                {t("Try simulation", "試す", "Thử mô phỏng")} →
              </span>
            </span>
          </button>
        ))}
      </div>
      {index !== null && (
        <Simulation key={index} index={index} item={projects[index]} t={t} />
      )}
    </section>
  );
}
