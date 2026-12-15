import { useEffect, useState } from "react";
import {
  FiArrowRight,
  FiPlay,
  FiDatabase,
  FiFilter,
  FiGrid,
  FiBell,
} from "react-icons/fi";
import { caseIds } from "./profile";
import type { Project, Translate } from "./profile";

function Stock({
  t,
  step,
  reset,
  runId,
}: {
  t: Translate;
  step: number;
  reset: () => void;
  runId: number;
}) {
  const [lastRetry, retry] = useState(-1);
  const retried = lastRetry === runId;
  const [mode, setMode] = useState(1);
  const [stock, setStock] = useState(10);
  const modes = [
    t("No lock", "ロックなし", "Không khóa"),
    t("Optimistic", "楽観", "Lạc quan"),
    t("Pessimistic", "悲観", "Bi quan"),
  ];
  const accepted = t("Confirmed", "確定", "Đã xác nhận");
  const rejected = t("Insufficient stock", "在庫不足", "Thiếu hàng");
  const firstConfirmed = stock >= 7;
  const remaining = stock - (firstConfirmed ? 7 : 0);
  const conflict = mode === 1 && firstConfirmed && !retried;
  const secondRead = mode === 0 ? stock : remaining;
  const secondConfirmed = secondRead >= 5 && !conflict;
  const finalStock = secondConfirmed ? secondRead - 5 : remaining;
  return (
    <div className="stock">
      <select
        className="lock-mobile"
        aria-label={t("Lock strategy", "ロック方式", "Chiến lược khóa")}
        value={mode}
        onChange={(e) => {
          setMode(Number(e.target.value));
          retry(-1);
          reset();
        }}
      >
        {modes.map((label, i) => (
          <option key={label} value={i}>
            {label}
          </option>
        ))}
      </select>
      <div className="switch">
        {modes.map((label, i) => (
          <button
            key={label}
            aria-pressed={mode === i}
            onClick={() => {
              setMode(i);
              retry(-1);
              reset();
            }}
          >
            {label}
          </button>
        ))}
      </div>
      <label>
        {t("Starting stock", "初期在庫", "Tồn kho đầu kỳ")}
        <select
          value={stock}
          onChange={(e) => {
            setStock(Number(e.target.value));
            retry(-1);
            reset();
          }}
        >
          {[4, 6, 10, 12, 20].map((n) => (
            <option key={n}>{n}</option>
          ))}
        </select>
      </label>
      <div>
        {t("A orders 7", "Aが7個注文", "A mua 7")}
        <b>{step < 1 ? "…" : firstConfirmed ? accepted : rejected}</b>
      </div>
      <div>
        {t("B orders 5", "Bが5個注文", "B mua 5")}
        <b>
          {step < 2
            ? "…"
            : conflict
              ? t("Retry required", "再試行が必要", "Cần thử lại")
              : secondConfirmed
                ? accepted
                : rejected}
        </b>
      </div>
      <div>
        {t("Remaining stock", "残り在庫", "Tồn kho còn lại")}
        <strong>
          {step === 0 ? stock : step === 1 ? remaining : finalStock}
        </strong>
      </div>
      <ol className="timeline">
        <li>
          00 ms · A {t("reads", "読取", "đọc")} {stock} · B{" "}
          {mode === 2 ? t("waits", "待機", "chờ khóa") : stock}
        </li>
        {step >= 1 && (
          <li>
            10 ms · A {firstConfirmed ? "COMMIT" : "ROLLBACK"} → {remaining} · v
            {firstConfirmed ? 2 : 1}
          </li>
        )}
        {step >= 2 && (
          <li>
            20 ms · B{" "}
            {mode === 2
              ? t("acquires lock", "ロック取得", "nhận khóa")
              : mode === 1 && firstConfirmed
                ? "v1 ≠ v2"
                : "v1"}{" "}
            →{" "}
            {mode === 1 && firstConfirmed
              ? "CONFLICT"
              : secondConfirmed
                ? "COMMIT"
                : "ROLLBACK"}
          </li>
        )}
        {retried && step >= 2 && (
          <li>
            30 ms · B {t("rechecks", "再確認", "đọc lại")} {remaining} →{" "}
            {secondConfirmed ? "COMMIT" : "ROLLBACK"} · {finalStock}
          </li>
        )}
      </ol>
      {step === 3 && conflict && (
        <button className="link" onClick={() => retry(runId)}>
          {t(
            "Retry B with fresh stock",
            "最新在庫でBを再試行",
            "Thử lại B với tồn kho mới",
          )}{" "}
          ↻
        </button>
      )}
      {step === 3 && retried && (
        <small>
          {t("Retry complete", "再試行完了", "Đã thử lại")} · B{" "}
          {secondConfirmed ? accepted : rejected}
        </small>
      )}
      {step === 3 && !retried && (
        <p>
          {mode === 0 && firstConfirmed && secondConfirmed
            ? t(
                "Lost update. B overwrites A’s change using the original stock.",
                "更新の消失。Bが古い在庫数でAの変更を上書きしました。",
                "Mất cập nhật. B ghi đè kết quả của A bằng số tồn cũ.",
              )
            : conflict
              ? t(
                  "The version changed. B must recheck stock before retrying.",
                  "バージョンが変わったため、Bは在庫の再確認が必要です。",
                  "Phiên bản đã thay đổi. B cần đọc lại tồn kho trước khi thử lại.",
                )
              : mode === 2
                ? t(
                    "B reads stock after A releases the lock.",
                    "Aのロック解除後にBが在庫を確認します。",
                    "B đọc tồn kho sau khi A nhả khóa.",
                  )
                : t(
                    "No conflicting writes.",
                    "書き込みの競合なし。",
                    "Không có xung đột ghi.",
                  )}
        </p>
      )}
    </div>
  );
}
function QueryExample({ step, t }: { step: number; t: Translate }) {
  // Synthetic fixture. Both predicates select the same calendar day.
  const dates = ["2025-12-01 00:00", "2025-12-01 23:59", "2025-12-02 00:00"];
  const initial = dates.filter((x) => x.slice(0, 10) === "2025-12-01");
  const revised = dates.filter((x) => x >= "2025-12-01" && x < "2025-12-02");
  return (
    <div className="sql-example">
      {t(
        "Example only · date filter",
        "説明用の例 · 日付条件",
        "Ví dụ minh họa · lọc theo ngày",
      )}
      <code>
        {step === 1
          ? "DATE(created_at) = '2025-12-01'"
          : "created_at >= '2025-12-01' AND created_at < '2025-12-02'"}
      </code>
      {step === 1 ? (
        t(
          "Check EXPLAIN for how rows are read.",
          "EXPLAINで読み取り方法を確認。",
          "Đọc EXPLAIN để xem cách truy xuất dữ liệu.",
        )
      ) : step === 2 ? (
        t(
          "Compare a range with the original predicate.",
          "元の条件と範囲指定を比較。",
          "So sánh điều kiện khoảng với bộ lọc ban đầu.",
        )
      ) : (
        <>
          <b>
            {initial.length} → {revised.length}
          </b>{" "}
          · {t("matching sample rows", "件のサンプルが一致", "dòng mẫu khớp")} ·{" "}
          {t(
            "next midnight excluded",
            "翌日0時を除外",
            "loại 0 giờ ngày kế tiếp",
          )}
        </>
      )}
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
  const [step, setStep] = useState(0);
  const [paused, pause] = useState(false);
  const [failure, fail] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [pages, setPages] = useState(237);
  const [runId, nextRun] = useState(0);
  const [tick, setTick] = useState(0);
  const blocked = index === 1 && failure && step === 2 && attempt === 0;
  const ratio = step === 3 ? 1 : Math.min(0.99, tick / 24);
  const [shared, share] = useState("");
  const running = !blocked && !paused && step > 0 && step < 3;
  useEffect(() => {
    if (!running) return;
    if (index === 1) {
      const timer = setTimeout(
        () => {
          const next = tick + 1;
          setTick(next);
          if (next === 12) setStep(2);
          if (next >= 24) setStep(3);
        },
        pages === 60 ? 55 : pages === 500 ? 155 : 100,
      );
      return () => clearTimeout(timer);
    }
    const timer = setTimeout(
      () => setStep(step + 1),
      index === 0 ? 1800 : 1200,
    );
    return () => clearTimeout(timer);
  }, [step, running, index, tick, pages]);
  const phases = [
    t("Query", "クエリ", "Truy vấn"),
    t("Filter", "絞り込み", "Lọc"),
    t("Result", "結果", "Kết quả"),
  ];
  return (
    <article tabIndex={-1} className="simulation panel" id="simulation">
      <div>
        <div className="section-bar">
          <strong className="accent">{item.title}</strong>
          <button
            className="link"
            onClick={async () => {
              const url = new URL(location.href);
              url.searchParams.delete("project");
              url.searchParams.set("case", caseIds[index]);
              url.searchParams.set("view", "engineer");
              url.hash = "simulation";
              try {
                await navigator.clipboard.writeText(url.href);
                share(t("Copied", "コピー済み", "Đã sao chép"));
              } catch {
                share(url.href);
              }
            }}
          >
            {shared || t("Share ↗", "共有 ↗", "Chia sẻ ↗")}
          </button>
        </div>
        <h3>{item.name}</h3>
        <p>{item.summary}</p>
        <small>
          {t(
            "Simulation · illustrative data",
            "シミュレーション・サンプルデータ",
            "Mô phỏng · dữ liệu minh họa",
          )}
        </small>
        <div className="steps" aria-hidden="true">
          {[
            phases,
            ["Dispatch", "Worker", t("Notify", "通知", "Báo tin")],
            ["A −7", "B −5", t("Stock", "在庫", "Tồn kho")],
          ][index].map((label, i) => (
            <span className={step === i + 1 ? "on" : ""} key={i}>
              {label}
            </span>
          ))}
        </div>
        <div aria-live={index === 1 && running ? "off" : "polite"}>
          {index === 0 && (
            <div className="result">
              {step === 1 ? (
                "30 min"
              ) : step === 2 ? (
                phases[1]
              ) : (
                <>
                  30 min → <span>0.3 s</span>
                </>
              )}
              {step === 3 && <small>6,000×</small>}
              {step > 0 && <QueryExample step={step} t={t} />}
              {step > 0 && (
                <small>
                  {
                    [
                      t(
                        "Inspect the execution plan",
                        "実行計画を確認",
                        "Xem kế hoạch thực thi",
                      ),
                      t(
                        "Refine the filter conditions",
                        "検索条件を改善",
                        "Điều chỉnh điều kiện lọc",
                      ),
                      t(
                        "Compare execution times",
                        "実行時間を比較",
                        "So sánh thời gian thực thi",
                      ),
                    ][step - 1]
                  }
                </small>
              )}
              {running && (
                <progress aria-label={phases[step - 1]} value={step} max={3} />
              )}
            </div>
          )}
          {index === 1 && (
            <div className="queue">
              <div className="queue-options">
                <label>
                  {t("Pages", "ページ", "Số trang")}{" "}
                  <select
                    disabled={step > 0 && step < 3}
                    value={pages}
                    onChange={(e) => {
                      setPages(Number(e.target.value));
                      setStep(0);
                      setTick(0);
                    }}
                  >
                    {[60, 237, 500].map((n) => (
                      <option key={n}>{n}</option>
                    ))}
                  </select>
                </label>
                <label>
                  <input
                    type="checkbox"
                    disabled={step > 0 && step < 3}
                    checked={failure}
                    onChange={(e) => {
                      fail(e.target.checked);
                      setStep(0);
                      setTick(0);
                    }}
                  />{" "}
                  {t("Fail first attempt", "初回失敗", "Giả lập lỗi lần đầu")}
                </label>
              </div>
              <strong>
                {Math.floor(pages * ratio)} / {pages} ·{" "}
                {Math.round(ratio * 100)}%
              </strong>
              {step > 0 && (
                <progress
                  aria-label={item.result}
                  max={pages}
                  value={Math.floor(pages * ratio)}
                />
              )}
              <p>
                {t(
                  "Original · 237 pages",
                  "元の237ページ",
                  "Ban đầu · 237 trang",
                )}{" "}
                · {t("Synchronous", "同期処理", "Đồng bộ")} →{" "}
                <b>
                  {step >= 2
                    ? t("30 s timeout", "30秒でタイムアウト", "Quá hạn 30 giây")
                    : step === 1
                      ? "…"
                      : "POST"}
                </b>
              </p>
              <p>
                {t("Queued", "キュー", "Hàng đợi")} →{" "}
                {tick < 3 ? "Dispatch" : tick < 23 ? "Worker" : "Store"}{" "}
                {blocked && t("· Job failed", "· 失敗", "· Lỗi tác vụ")}{" "}
                {attempt === 1 &&
                  step > 0 &&
                  t("· Retry 1", "· 再試行 1", "· Thử lại 1")}{" "}
                {step === 3 && (
                  <strong>
                    {" "}
                    → <FiBell /> {t("PDF ready", "PDF完成", "PDF sẵn sàng")}
                  </strong>
                )}
              </p>
            </div>
          )}
          {index === 2 && (
            <Stock
              step={step}
              runId={runId}
              reset={() => {
                pause(false);
                setTick(0);
                setAttempt(0);
                setStep(0);
              }}
              t={t}
            />
          )}
        </div>
        <div className="actions">
          <button
            className="gold"
            onClick={() => {
              if (blocked) setAttempt(1);
              else if (running || paused) pause(!paused);
              else {
                nextRun(runId + 1);
                setTick(0);
                setAttempt(0);
                setStep(1);
              }
            }}
          >
            <FiPlay />
            {blocked
              ? t("Retry job", "再試行", "Thử lại tác vụ")
              : paused
                ? t("Resume", "再開", "Tiếp tục")
                : running
                  ? t("Pause", "一時停止", "Tạm dừng")
                  : step === 3
                    ? t("Replay simulation", "再実行", "Chạy lại")
                    : t(
                        "Run simulation",
                        "シミュレーション開始",
                        "Chạy mô phỏng",
                      )}
          </button>
          {step > 0 && step < 3 && (
            <button
              onClick={() => {
                pause(false);
                setTick(0);
                setAttempt(0);
                setStep(0);
              }}
            >
              {t("Reset", "リセット", "Đặt lại")}
            </button>
          )}
          <details>
            <summary>
              {t("Read case study", "詳細を見る", "Xem phân tích")}
            </summary>
            <p>{item.detail}</p>
            <small>{item.stack}</small>
            <p>
              {t("Verification example", "検証例", "Ví dụ kiểm chứng")} ·{" "}
              {
                [
                  t(
                    "Compare the same input, row IDs and totals before and after the filter change. Check the execution plan and repeat timings on identical data.",
                    "同一データで変更前後のID・件数と実行計画、処理時間を比較します。",
                    "Dùng cùng dữ liệu để đối chiếu ID, số dòng, kế hoạch thực thi và đo lại thời gian sau khi đổi bộ lọc.",
                  ),
                  t(
                    "Check that retries do not duplicate output and that the notification follows a successful save.",
                    "再試行時の重複出力と保存成功後の通知を確認します。",
                    "Kiểm tra thử lại không tạo tệp trùng và thông báo chỉ xuất hiện khi lưu thành công.",
                  ),
                  t(
                    "No lock risks lost updates. Optimistic locking checks a version. Pessimistic locking makes the second writer wait.",
                    "ロックなしでは更新消失のリスクがあります。楽観は版を照合し、悲観は待機します。",
                    "Không khóa có thể mất cập nhật. Khóa lạc quan kiểm tra phiên bản. Khóa bi quan buộc giao dịch sau chờ.",
                  ),
                ][index]
              }
            </p>
          </details>
        </div>
      </div>
      <div aria-hidden="true" className={"blueprint step-" + step}>
        {index === 0 ? (
          [FiDatabase, FiFilter, FiGrid].map((Icon, i) => (
            <div key={i} className={"layer " + (step === i + 1 ? "lit" : "")}>
              <Icon />
              <span>{phases[i]}</span>
            </div>
          ))
        ) : (
          <div className={"case-art art-" + index} />
        )}
      </div>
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
          {t("Engineering case studies", "技術事例", "Bài toán kỹ thuật")}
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
