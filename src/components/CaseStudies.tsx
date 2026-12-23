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

import { Measurement } from "./Measurement";
import { LockLab, Delivery, CaseNav } from "./Extras56";
import { Evidence56 } from "./Evidence56";
import { ImportDemo, ApiDemo, Latest } from "./DataCases";
import { extraCases, stepsFor, tradeoffs } from "./dataModels";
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
            "The project used ROW_NUMBER(). This separate example compares row IDs for one day. It does not reproduce the production query.",
            "実際の案件ではROW_NUMBER()を使用しました。ここでは別の例で1日分のIDを比較します。本番クエリの再現ではありません。",
            "Dự án thực tế dùng ROW_NUMBER(). Ví dụ độc lập này so sánh ID trong một ngày và không tái hiện truy vấn production.",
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
            (step
              ? ""
              : t("Not evaluated yet · ", "未評価 · ", "Chưa kiểm tra · ")) +
            step +
            " / 6"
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
      <div id="evidence55" tabIndex={-1}>
        <Measurement t={t} />
      </div>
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
  duplicateAt,
  send,
}: ViewProps & { duplicate: boolean; duplicateAt: number; send: () => void }) {
  const history = queueFrames(
      c,
      duplicate ? ["Q-042", "Q-042"] : ["Q-042"],
    ).slice(0, step + 1),
    f = history[step],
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
  const phaseForFault =
    c.fault === "notify"
      ? "notifying"
      : c.fault === "save"
        ? "saving"
        : "processing";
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
      {f.stage === "failed" && (
        <p>
          {labels[phase]} ·{" "}
          {f.attempt === 3
            ? t("Attempt limit reached", "試行上限に到達", "Đã hết lượt")
            : phase === "processing" && c.recovery === "checkpoint"
              ? t("Resume at page ", "再開ページ ", "Tiếp tục từ trang ") +
                (f.pages + 1)
              : labels.retrying}
        </p>
      )}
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
      <div className="journal">
        <h3>{t("Execution history", "実行履歴", "Lịch sử xử lý")} · Q-042</h3>
        <small>
          {t(
            "Simulation · files / notifications",
            "シミュレーション・ファイル / 通知",
            "Mô phỏng · tệp / thông báo",
          )}
        </small>
        {history.map((x, j) => (
          <div key={j}>
            {[
              "dispatch",
              "failed",
              "retrying",
              "notifying",
              "completed",
            ].includes(x.stage) && (
              <div className="auditRow">
                <span>
                  #{x.attempt} ·{" "}
                  {x.stage === "notifying" && x.files !== history[j - 1]?.files
                    ? t("PDF saved", "PDF保存済み", "Đã lưu PDF")
                    : labels[x.stage]}{" "}
                  {x.stage === "failed" &&
                    " · " + labels[phaseForFault] + " · " + x.pages}
                </span>
                <b>
                  {x.files} / {x.notifications}
                </b>
              </div>
            )}
            {duplicate && duplicateAt === j && (
              <div className="auditRow">
                <span>
                  {t("Duplicate ignored", "重複を除外", "Đã bỏ qua bản trùng")}
                </span>
                <b>
                  {x.files} / {x.notifications}
                </b>
              </div>
            )}
          </div>
        ))}
        <small>
          {t(
            "The same key protects each file and notification.",
            "同じIDで保存・通知の重複を防止します。",
            "Cùng mã công việc để tránh tạo tệp và gửi thông báo trùng.",
          )}
        </small>
      </div>
    </div>
  );
}
function Stock({
  c,
  t,
  step,
  update,
  drafts,
  edit,
}: ViewProps & {
  drafts: Record<string, string>;
  edit: (draft: Record<string, string>) => void;
}) {
  const r = transact(c, c.strategy),
    mode = strategies.indexOf(c.strategy);
  const names = [
    t("No lock", "ロックなし", "Không khóa"),
    t("Optimistic", "楽観ロック", "Khóa lạc quan"),
    t("Pessimistic", "悲観ロック", "Khóa bi quan"),
  ];
  const invalid = Object.keys(drafts).length > 0;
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
              value={drafts[k] ?? c[k]}
              aria-invalid={k in drafts}
              onChange={(e) => {
                const next = { ...drafts };
                if (!e.target.validity.valid || !/^\d+$/.test(e.target.value)) {
                  edit({ ...next, [k]: e.target.value });
                  return;
                }
                delete next[k];
                edit(next);
                update({ [k]: Number(e.target.value) });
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
            edit({});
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
      {invalid && (
        <p role="alert">
          {t(
            "Enter whole numbers. Stock 0–9999, orders 1–9999.",
            "在庫は0〜9999、注文は1〜9999の整数です。",
            "Nhập số nguyên, tồn 0–9999, đơn 1–9999.",
          )}
        </p>
      )}
      {invalid ? null : (
        <>
          <h3>
            {t(
              "Expected outcomes after completion",
              "完了時の予測",
              "Dự kiến sau khi hoàn tất",
            )}
          </h3>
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
                      ? s === "optimistic" && z.conflict
                        ? t("Retry ", "再試行 ", "Thử lại ") + z.second
                        : s === "pessimistic"
                          ? z.second + " · " + wait
                          : t("Balanced", "一致", "Khớp số dư")
                      : t("Lost update", "更新の消失", "Mất cập nhật") +
                        (z.oversold
                          ? " · " +
                            t("Oversold ", "超過 ", "Bán vượt ") +
                            z.oversold
                          : "")}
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
          <div className="reconcile">
            <h3>{t("Current execution", "現在の処理", "Thực thi hiện tại")}</h3>
            {[
              [r.first, r.x, step >= 2, r.ok],
              [r.second, r.y, done, r.accepted],
            ].map(([id, qty, resolved, confirmed]) => (
              <div key={String(id)} className="auditRow">
                <b>
                  {id} · {qty}
                </b>
                <span>
                  {!resolved
                    ? t("Pending", "保留", "Đang chờ")
                    : confirmed
                      ? t("Confirmed", "確定", "Đã xác nhận")
                      : deny +
                        " · " +
                        t("Insufficient stock", "在庫不足", "Thiếu hàng")}
                </span>
              </div>
            ))}
            {done && (
              <div className="auditRow">
                <span>
                  {t("Balance", "残数", "Số dư")} · {c.stock} − {r.units} ={" "}
                  {r.balance}
                </span>
                <b>DB {r.final}</b>
              </div>
            )}
          </div>
          <output>
            {done ? (
              <>
                {r.conflict &&
                  t("Retry complete · ", "再試行完了 · ", "Đã thử lại · ")}
                DB <strong>{r.final}</strong> ·{" "}
                {t("Confirmed", "確定", "Đã xác nhận")} {r.units} ·{" "}
                {t("Oversold", "過剰販売", "Bán vượt")} {r.oversold} · Δ{" "}
                {r.delta} ·{" "}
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
        </>
      )}
    </div>
  );
}
function simulationLink(
  index: number,
  c: Config,
  t: Translate,
  step: number,
  code: boolean,
  duplicate: boolean,
  duplicateAt: number,
) {
  const u = new URL(location.href);
  u.search = new URLSearchParams({
    view: u.searchParams.get("view") || "recruiter",
    lang: t("en", "ja", "vi"),
    case: caseIds[index],
    ...(index >= 3 && ["1", "2"].includes(u.searchParams.get("proof") || "")
      ? { proof: u.searchParams.get("proof")! }
      : {}),
    tab: code ? "code" : "compare",
    step: String(step),
    ...(index === 1 && duplicate
      ? { duplicate: "1", at: String(duplicateAt) }
      : {}),
    ...Object.fromEntries(
      Object.entries(c)
        .filter(
          ([k]) =>
            k === "speed" ||
            (index === 0 && ["query", "sample"].includes(k)) ||
            (index === 3 && ["rows", "policy", "error"].includes(k)) ||
            (index === 4 &&
              (k === "outcome" ||
                (k === "repeat" &&
                  step === stepsFor(index, c) &&
                  c.repeat === "1"))) ||
            (index === 1
              ? ["pages", "fault", "recovery"].includes(k)
              : index === 2 &&
                ["stock", "a", "b", "order", "strategy"].includes(k)),
        )
        .map(([k, v]) => [k, String(v)]),
    ),
  }).toString();
  const current = new URLSearchParams(location.search);
  for (const key of [
    "pane",
    "lock",
    "collisions",
    "batchSize",
    "scope",
    "chapter",
    "caption",
  ])
    if (current.has(key)) u.searchParams.set(key, current.get(key)!);
  u.hash =
    current.get("pane") === "evidence"
      ? "evidence55"
      : current.get("pane") === "run"
        ? "run56"
        : "simulation";
  return u;
}
function Simulation({
  index,
  item,
  t,
}: {
  index: number;
  item: ReturnType<typeof extraCases>[number];
  t: Translate;
}) {
  const q = new URLSearchParams(location.search);
  const initial = q.get("case") === caseIds[index] ? q : new URLSearchParams();
  const [c, set] = useState(() => config(initial));
  const [drafts, editDrafts] = useState<Record<string, string>>({});
  const invalid = Object.keys(drafts).length > 0;
  const frames = queueFrames(c),
    r = transact(c, c.strategy);
  const max =
    stepsFor(index, c) ?? [6, frames.length - 1, r.conflict ? 5 : 3][index];
  const [step, move] = useState(() =>
    initial.get("step") === "conflict" && index === 2 && r.conflict
      ? 3
      : Math.min(
          max,
          Math.max(0, Math.floor(Number(initial.get("step")) || 0)),
        ),
  );
  const [playback, setPlayback] = useState<"idle" | "playing" | "paused">(
    "idle",
  );
  const playing = playback === "playing";
  const [duplicateAt, send] = useState(
      initial.get("duplicate") === "1"
        ? Math.max(0, Math.min(step, Number(initial.get("at") ?? step) || 0))
        : -1,
    ),
    [shared, share] = useState("");
  const duplicate = duplicateAt >= 0 && step >= duplicateAt;
  const [code, showCode] = useState(initial.get("tab") === "code");
  const failed = index === 1 && frames[step].stage === "failed",
    conflict = index === 2 && step === 3 && r.conflict;
  const end = step === max,
    blocked = !end && (failed || conflict);
  useEffect(() => {
    if (!playing || end || blocked || invalid) return;
    const id = setTimeout(
      () => move((s) => s + 1),
      (index === 1 || index === 3 ? 125 : 550) / c.speed,
    );
    return () => clearTimeout(id);
  }, [step, playing, end, blocked, invalid, index, c.speed]);
  function reset() {
    setPlayback("idle");
    move(0);
    if (index === 4) set((v) => ({ ...v, repeat: "0" }));
    send(-1);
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
    set({ ...c, ...(!p.speed ? { repeat: "0" } : {}), ...p });
  }
  useEffect(() => {
    const stop = () =>
      setPlayback((current) => (current === "playing" ? "paused" : current));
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
      setPlayback("playing");
    } else if (blocked) {
      move(step + 1);
      setPlayback("playing");
    } else setPlayback(playing ? "paused" : "playing");
  }
  useEffect(() => {
    const current = new URL(location.href);
    if (
      current.searchParams.get("case") !== caseIds[index] ||
      !["#simulation", "#run56", "#evidence55"].includes(current.hash)
    )
      return;
    const link = simulationLink(
      index,
      c,
      t,
      step,
      code,
      duplicate,
      duplicateAt,
    );
    if (current.href !== link.href)
      history.replaceState(history.state, "", link);
  }, [index, c, t, step, code, duplicate, duplicateAt]);
  function activateSimulation(event: React.SyntheticEvent) {
    if ((event.target as Element).closest(".nav56,#evidence55,.lock56")) return;
    const current = new URL(location.href);
    if (
      current.searchParams.get("case") !== caseIds[index] ||
      !["#simulation", "#run56"].includes(current.hash)
    ) {
      const next = simulationLink(
        index,
        c,
        t,
        step,
        code,
        duplicate,
        duplicateAt,
      );
      next.searchParams.set("pane", "run");
      next.hash = "run56";
      history.replaceState(history.state, "", next);
      window.dispatchEvent(new Event("case-pane"));
    }
  }
  const props = { c, step, t, update };
  return (
    <article
      onChangeCapture={activateSimulation}
      onClickCapture={activateSimulation}
      className="playground panel"
      id="simulation"
      tabIndex={-1}
    >
      {history.state?.returnTo && (
        <button className="link" onClick={() => history.back()}>
          ← {t("Return", "戻る", "Quay lại")}
        </button>
      )}
      <div className="section-bar">
        <b>
          {t("Project outcome", "業務実績", "Kết quả dự án")} · {item.result}{" "}
          {index === 0
            ? t("· 6,000×", "· 6,000倍", "· 6.000×")
            : index === 1
              ? "· POST 30 s"
              : ""}
        </b>
        <button
          className="link"
          onClick={async () => {
            const u = simulationLink(
              index,
              c,
              t,
              step,
              code,
              duplicate,
              duplicateAt,
            );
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
      <CaseNav t={t} id={caseIds[index]} />
      <p id="overview56" className="decision54">
        {item.summary}
      </p>
      <details className="caseContext54" open={window.innerWidth > 960}>
        <summary>
          {t("Decision & trade-off", "判断と注意点", "Quyết định và đánh đổi")}
        </summary>

        <p className="trade54">
          <b>{t("Trade-off", "設計上の注意", "Đánh đổi")}</b> ·{" "}
          {tradeoffs(t)[index]}
        </p>
        <details>
          <summary>
            {item.title} · {item.stack}
          </summary>
          <p>{item.detail}</p>
          {item.contributions?.map(({ label, text }) => (
            <p className="workContribution" key={label}>
              <strong>{label}</strong>
              {text}
            </p>
          ))}
        </details>
      </details>
      <div id="run56" tabIndex={-1} />
      {index === 0 && (
        <div className="switch">
          {["latest", "date"].map((query, i) => (
            <button
              key={query}
              aria-pressed={c.query === query}
              onClick={() => update({ query })}
            >
              {i
                ? t("Date filter", "日付条件", "Lọc ngày")
                : t("Latest record", "最新レコード", "Bản ghi mới nhất")}
            </button>
          ))}
        </div>
      )}
      {conflict && !invalid && (
        <div className="callout" role="status">
          <b className="accent">
            {t(
              "Pending · Version conflict",
              "保留・バージョン競合",
              "Đang chờ · Xung đột phiên bản",
            )}
          </b>
          <p>
            {r.first} · {r.x} → DB {r.remaining} (v2). {r.second} ·{" "}
            {t(
              "Read v1. Reread stock before ordering",
              "v1を読取。在庫を再確認してから注文",
              "Đã đọc v1. Cần kiểm tra lại tồn trước khi đặt",
            )}{" "}
            {r.y}.
          </p>
        </div>
      )}
      {failed && (
        <div className="callout" role="status">
          <b>
            {t("Failed", "失敗", "Lỗi")} · {frames[step].attempt}/3 ·{" "}
            {frames[step].pages}/{c.pages}
          </b>
          <p>
            {c.fault === "notify"
              ? t(
                  "PDF saved. Retry notification only.",
                  "PDF保存済み。通知のみ再試行。",
                  "Đã lưu PDF. Chỉ thử lại thông báo.",
                )
              : c.fault === "save"
                ? t("Save failed", "保存失敗", "Lưu thất bại")
                : t("Worker stopped", "ワーカー停止", "Worker đã dừng")}{" "}
            · {frames[step].files} PDF / {frames[step].notifications}{" "}
            {t("alerts", "通知", "thông báo")}
          </p>
        </div>
      )}
      <div className="controls playback">
        <b>{t("Simulation", "シミュレーション", "Mô phỏng")}</b>
        <button
          disabled={!step || invalid}
          onClick={() => {
            setPlayback("paused");
            move(step - 1);
          }}
        >
          ‹ {t("Previous", "前へ", "Trước")}
        </button>
        <button className="gold" disabled={invalid} onClick={advance}>
          {end
            ? t("Replay", "再生", "Chạy lại")
            : failed
              ? c.fault === "notify"
                ? t("Retry notification", "通知のみ再試行", "Gửi lại thông báo")
                : t("Retry job", "再試行", "Thử lại tác vụ")
              : conflict
                ? t("Retry ", "再試行 ", "Thử lại ") + r.second
                : playing
                  ? t("Pause", "一時停止", "Tạm dừng")
                  : step || playback === "paused"
                    ? t("Resume", "再開", "Tiếp tục")
                    : t("Run simulation", "開始", "Chạy mô phỏng")}
        </button>
        <button
          disabled={end || blocked || invalid}
          onClick={() => {
            setPlayback("paused");
            move(step + 1);
          }}
        >
          {t("Next", "次へ", "Tiếp")} ›
        </button>
        <button
          onClick={() => {
            editDrafts({});
            reset();
          }}
        >
          {t("Reset", "リセット", "Đặt lại")}
        </button>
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
      {index !== 1 && index !== 3 && (
        <progress aria-label={item.name} value={step} max={max} />
      )}
      {index === 0 ? (
        c.query === "latest" ? (
          <Latest {...props} />
        ) : (
          <SQL step={step} t={t} />
        )
      ) : index === 1 ? (
        <Queue
          {...props}
          duplicate={duplicate}
          duplicateAt={duplicateAt}
          send={() => send(step)}
        />
      ) : index === 3 ? (
        <ImportDemo
          {...props}
          fix={() => {
            set({ ...c, error: "none" });
            move(c.policy === "batch" ? step - 1 : 0);
            setPlayback("playing");
          }}
        />
      ) : index === 4 ? (
        <ApiDemo
          key={step}
          {...props}
          repeat={() => set({ ...c, repeat: "1" })}
        />
      ) : (
        <Stock
          {...props}
          drafts={drafts}
          edit={(d) => {
            setPlayback("paused");
            editDrafts(d);
          }}
        />
      )}
      {index === 1 && (
        <Delivery
          t={t}
          frames={frames}
          step={step}
          preset={() => {
            const next = { ...c, fault: "notify" };
            update(next);
            move(queueFrames(next).findIndex((x) => x.stage === "failed"));
          }}
        />
      )}
      {index === 2 && <LockLab t={t} />}
      {index >= 3 && <Evidence56 t={t} api={index === 4} />}
      {code && (
        <aside>
          <pre>
            {
              [
                c.query === "latest"
                  ? "-- Resolve timestamp ties by ID\nROW_NUMBER() OVER (PARTITION BY building ORDER BY ts DESC,id DESC)"
                  : "-- Exclude next midnight\nSELECT id FROM events WHERE created_at >= '2025-12-01' AND created_at < '2025-12-02';",
                "// Publish only after durable storage\n$exports->storeOnce($jobId, $pdf);\n$notifications->sendOnce($jobId);",
                c.strategy === "none"
                  ? "-- A stale value may overwrite a sale\nSELECT qty FROM stock WHERE id = :id;\nUPDATE stock SET qty = :next WHERE id = :id;"
                  : c.strategy === "pessimistic"
                    ? "-- Hold the row until commit\nSTART TRANSACTION;\nSELECT qty FROM stock WHERE id = :id FOR UPDATE;\nUPDATE stock SET qty = qty - :n WHERE id = :id AND qty >= :minimum;\nCOMMIT;"
                    : "-- Retry after a version mismatch\nUPDATE stock SET qty = qty - :amount, version = version + 1\nWHERE id = :id AND version = :expected AND qty >= :minimum;",
                c.policy === "all"
                  ? "// Roll back every chunk on failure\nDB::transaction(function () use ($chunks) {\n  foreach ($chunks as $rows) validateAndSave($rows);\n});"
                  : "// Commit independent batches\nforeach ($chunks as $rows) DB::transaction(fn() => validateAndSave($rows));",
                "// Four total attempts including the first request\n$response = Http::retry(4, 250, $isTransient)->get($url);\nstoreOnce(validatePayload($response->json()));",
              ][index]
            }
          </pre>
          <p>
            {
              [
                c.query === "latest"
                  ? t(
                      "Keep rank 1 per building.",
                      "各建物の1位を取得。",
                      "Giữ dòng hạng 1 mỗi tòa nhà.",
                    )
                  : t(
                      "The range can use a date index. Check the actual plan.",
                      "範囲検索のインデックス利用は実行計画で確認します。",
                      "Xem kế hoạch thực thi để biết cách dùng chỉ mục.",
                    ),
                t(
                  "Pseudocode. Use a stable job key for each side effect.",
                  "疑似コード。保存と通知に同じジョブIDを使います。",
                  "Mã giả. Dùng cùng mã tác vụ để tránh lưu và gửi trùng.",
                ),
                c.strategy === "none"
                  ? t(
                      "A stale write can erase a sale.",
                      "古い値で上書きする危険があります。",
                      "Ghi giá trị cũ có thể làm mất lần bán trước.",
                    )
                  : c.strategy === "pessimistic"
                    ? t(
                        "Keep transactions short. Check the affected row count before confirming a sale.",
                        "短いトランザクションで更新件数を確認します。",
                        "Giữ giao dịch ngắn. Kiểm tra số dòng cập nhật trước khi xác nhận.",
                      )
                    : t(
                        "Use the order quantity for both parameters. Recheck version and quantity if no row changed.",
                        "注文数を両方に指定し、更新0件なら版と在庫を再確認。",
                        "Dùng cùng lượng đặt cho hai tham số. Nếu không có dòng cập nhật, đọc lại phiên bản và tồn.",
                      ),
                t(
                  "Illustration · throw on validation failure.",
                  "例・検証失敗時に例外を投げます。",
                  "Minh họa · ném ngoại lệ khi dữ liệu sai.",
                ),
                t(
                  "Illustration · retry transient errors only in production.",
                  "例・本番では一時的なエラーのみ再試行。",
                  "Minh họa · chỉ thử lại lỗi tạm thời trên production.",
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
  schema,
}: {
  schema: () => void;
  projects: Project[];
  t: Translate;
  index: number | null;
  select: (n: number | null, proof?: number) => void;
}) {
  return (
    <section id="projects">
      <div className="section-bar">
        <h2>
          {t("Engineering cases", "技術課題と解決事例", "Bài toán kỹ thuật")}
        </h2>
        {index !== null && (
          <button className="link" onClick={() => select(null)}>
            {t("Collapse", "閉じる", "Thu gọn")} ↑
          </button>
        )}
      </div>
      <div className="cases">
        {extraCases(projects, t).map((item, i) => (
          <button
            key={i}
            className="panel case"
            id={"case-" + i}
            aria-pressed={index === i}
            aria-expanded={index === i}
            onClick={() => select(i)}
          >
            <FiArrowRight className="arrow" />
            <span className="caseNo">0{i + 1}</span>
            <span>
              <strong>
                {i === 2
                  ? t("Stock locking", "在庫ロック", "Khóa tồn kho")
                  : item.name}
              </strong>
              <small>{item.result}</small>
              <span className="try">
                {t("Try simulation", "試す", "Thử mô phỏng")} →
              </span>
            </span>
          </button>
        ))}
      </div>
      <div className="quick55">
        <button id="schema-link55" className="link" onClick={schema}>
          {t("Schema & ERD", "DB設計", "Sơ đồ ERD")}&nbsp;↗
        </button>
        <button
          id="coverage-link55"
          className="link"
          onClick={() => select(3, 1)}
        >
          PHPUnit · {t("Coverage", "網羅率", "Độ bao phủ")} →
        </button>
      </div>
      {index !== null && (
        <Simulation
          key={index}
          index={index}
          item={extraCases(projects, t)[index]}
          t={t}
        />
      )}
    </section>
  );
}
