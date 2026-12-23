import { useEffect, useState } from "react";
import type { Translate } from "./profile";
import type { queueFrames } from "./simulation";

import { param, remember56, base56 } from "./evidenceState";
export function CaseNav({ id, t }: { id: string; t: Translate }) {
  const [current, select] = useState(
    param("pane") ||
      (location.hash === "#evidence55" ? "evidence" : "overview"),
  );
  useEffect(() => {
    const sync = () => select(param("pane") || "overview");
    window.addEventListener("case-pane", sync);
    return () => window.removeEventListener("case-pane", sync);
  }, []);
  const targets = ["simulation", "run56", "evidence55"];
  return (
    <div className="switch nav56">
      {t(
        "Overview|Simulation|Evidence",
        "概要|シミュレーション|検証結果",
        "Tổng quan|Mô phỏng|Kiểm chứng",
      )
        .split("|")
        .map((name, i) => {
          const pane = ["overview", "run", "evidence"][i];
          return (
            <button
              key={pane}
              aria-pressed={pane === current}
              onClick={() => {
                select(pane);
                remember56({ pane, case: id }, targets[i]);
                const el = document.getElementById(targets[i]);
                el?.focus({ preventScroll: true });
                el?.scrollIntoView({ block: "start" });
              }}
            >
              {name}
            </button>
          );
        })}
    </div>
  );
}

export function Delivery({
  t,
  frames,
  step,
  preset,
}: {
  t: Translate;
  frames: ReturnType<typeof queueFrames>;
  step: number;
  preset: () => void;
}) {
  const f = frames[step],
    saved = frames.findIndex((x) => x.files === 1);
  const safe = frames
    .slice(0, step + 1)
    .every((x) => x.notifications <= x.files && x.files <= 1);
  return (
    <div id="evidence55" tabIndex={-1} className="inset56">
      <div className="section-bar">
        <h3>{t("Delivery checks", "配信確認", "Kiểm tra gửi thông báo")}</h3>
        <button className="link" onClick={preset}>
          {t(
            "Simulate notification failure",
            "通知失敗を再現",
            "Mô phỏng lỗi thông báo",
          )}{" "}
          →
        </button>
      </div>
      <p>
        {t(
          "Simulation · Only retry delivery after the PDF is stored. Repeated requests reuse the same job key.",
          "シミュレーション・保存後は同一キーで通知だけを再試行。",
          "Mô phỏng · Sau khi lưu PDF, chỉ thử lại thông báo. Job trùng dùng cùng khóa.",
        )}
      </p>
      {f.files === 1 && !f.notifications && f.stage === "failed" && (
        <strong className="accent">
          {t(
            "The PDF is safe. Retry notification only.",
            "PDF保存済み。通知のみ再試行。",
            "PDF đã lưu. Chỉ gửi lại thông báo.",
          )}
        </strong>
      )}
      <table>
        <thead>
          <tr>
            <th>Q-042</th>
            <th>PDF</th>
            <th>{t("Alerts", "通知", "Thông báo")}</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>{t("At storage", "保存時", "Lúc lưu")}</td>
            <td>{saved >= 0 && step >= saved ? 1 : "—"}</td>
            <td>{saved >= 0 && step >= saved ? 0 : "—"}</td>
          </tr>
          <tr>
            <td>{t("Current", "現在", "Hiện tại")}</td>
            <td>{f.files}</td>
            <td>{f.notifications}</td>
          </tr>
          <tr>
            <td>{t("Success requires", "成功条件", "Yêu cầu khi xong")}</td>
            <td>1</td>
            <td>1</td>
          </tr>
        </tbody>
      </table>
      <small>
        {t("Save before notify", "保存後に通知", "Lưu trước khi gửi")} ·{" "}
        {safe ? "✓ PASS" : "FAIL"}
      </small>
    </div>
  );
}
type Trace = {
  ms: number;
  errors: Record<string, number>;
  beforeRetry: number[];
  after: number[];
};
export function LockLab({ t }: { t: Translate }) {
  const modes = ["deadlock", "ordered", "timeout"];
  const [attempt, conflict] = useState(() =>
    Math.max(0, ["0", "1", "2", "3"].indexOf(param("collisions") || "0")),
  );
  const recordConflict = (n: number) => {
    conflict(n);
    remember56(
      { case: "locking", collisions: String(n), pane: "evidence" },
      "evidence55",
    );
  };
  const [mode, set] = useState(Math.max(0, modes.indexOf(param("lock") || "")));
  const [log, show] = useState<Record<string, Trace>>();
  const [failed, fail] = useState(false);
  useEffect(() => {
    const ac = new AbortController();
    fetch(base56 + "concurrency.json", { signal: ac.signal })
      .then((r) => r.json())
      .then(show)
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, []);
  const run = log?.[modes[mode]],
    victim = Object.keys(run?.errors || {})[0];
  const lock = t("Lock", "ロック", "Khóa"),
    wait = t("Wait", "待機", "Chờ"),
    done = t("Commit", "確定", "Ghi"),
    retry = t("Retry", "再試行", "Thử lại");
  return (
    <section id="evidence55" tabIndex={-1} className="inset56 lock56">
      <h3>{t("Two MySQL sessions", "MySQLの2接続", "Hai kết nối MySQL")}</h3>
      <div className="controls">
        {[
          "Deadlock",
          t("Ordered locks", "順序統一", "Cùng thứ tự"),
          "Timeout",
        ].map((name, j) => (
          <button
            key={j}
            aria-pressed={mode === j}
            onClick={() => {
              set(j);
              remember56(
                { case: "locking", lock: modes[j], pane: "evidence" },
                "evidence55",
              );
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <p>
        {t(
          "Independent test · Each session subtracts one unit from both items. Both start at 20.",
          "独立検証・初期在庫は各20。各接続が2商品を1個ずつ減算。",
          "Thử nghiệm độc lập · Mỗi mặt hàng có 20 đơn vị. Mỗi phiên trừ một đơn vị ở cả hai mặt hàng.",
        )}
      </p>
      {run ? (
        <>
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>A</th>
                <th>B</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>01</td>
                <td>{lock} 7</td>
                <td>{mode === 0 ? lock + " 5" : wait + " 7"}</td>
              </tr>
              <tr>
                <td>02</td>
                <td>{mode === 0 ? wait : lock} 5</td>
                <td>
                  {mode === 1 ? lock + " 5" : mode === 2 ? "1205" : wait + " 7"}
                </td>
              </tr>
              <tr>
                <td>03</td>
                <td>{victim === "A" ? "Rollback" : done}</td>
                <td>{victim === "B" ? "Rollback" : done}</td>
              </tr>
            </tbody>
          </table>
          <div className="flow55">
            <div>
              {victim ? victim + " · " + run.errors[victim] : done} · {run.ms}{" "}
              ms
              <br />
              <b>{run.beforeRetry.join(" / ")}</b>
            </div>
            <div>
              {victim ? retry + " " + victim : done} ·{" "}
              {run.after.every((n) => n === 18) ? "✓ PASS" : "FAIL"}
              <br />
              <b>{run.after.join(" / ")}</b>
            </div>
          </div>
          <small>
            {t(
              "Time excludes retry. The deadlock victim can vary. Use a consistent lock order.",
              "再試行時間は除外。ロールバック対象は変わります。順序を統一してください。",
              "Thời gian chưa gồm retry. MySQL chọn phiên rollback khi deadlock. Nên khóa theo cùng thứ tự.",
            )}
          </small>
        </>
      ) : failed ? (
        <p>{t("Report unavailable", "取得失敗", "Không tải được báo cáo")}</p>
      ) : (
        "…"
      )}
      <details open={attempt > 0}>
        <summary>
          {t(
            "Simulation · Optimistic retry limit",
            "シミュレーション・楽観ロックの再試行上限",
            "Mô phỏng · giới hạn thử lại khóa lạc quan",
          )}
        </summary>
        <p>
          {t(
            "A competing writer changes the version before each conditional update. No stale write is accepted.",
            "更新前に別の書き込みでバージョンが変わり、古い更新は拒否されます。",
            "Mỗi lần ghi có điều kiện, phiên khác đã đổi phiên bản. Không chấp nhận ghi với phiên bản cũ.",
          )}
        </p>
        <pre>
          UPDATE stock SET qty = qty - 1, version = version + 1 WHERE id = 7 AND
          version = {attempt || 1}
        </pre>
        {Array.from({ length: attempt }, (_, i) => (
          <p key={i}>
            v{i + 1} → v{i + 2} ·{" "}
            {t("0 rows updated", "更新0件", "0 dòng cập nhật")}
          </p>
        ))}
        <div role="status">
          {attempt}/3 ·{" "}
          {attempt === 3
            ? t(
                "Stopped · Retry limit reached",
                "再試行上限に到達",
                "Dừng vì hết lượt thử",
              )
            : t("Three attempts maximum", "最大3回", "Tối đa 3 lần")}
        </div>
        <div className="controls">
          <button
            disabled={attempt === 3}
            onClick={() => recordConflict(attempt + 1)}
          >
            {t("Trigger conflict", "競合を発生", "Tạo xung đột")}
          </button>
          <button onClick={() => recordConflict(0)}>
            {t("Clear attempts", "試行をクリア", "Xóa lượt thử")}
          </button>
        </div>
      </details>
      <p>
        <a href={base56 + "concurrency.json"} download>
          JSON ↓
        </a>{" "}
        ·{" "}
        <a href={base56 + "source.zip"} download>
          PHP / SQL ↓
        </a>
      </p>
    </section>
  );
}
