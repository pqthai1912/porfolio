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
}: {
  t: Translate;
  step: number;
  reset: () => void;
}) {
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
  const conflict = mode === 1 && firstConfirmed;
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
      {step === 3 && (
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
  const [shared, share] = useState("");
  const running = !paused && step > 0 && step < 3;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(
      () => setStep(step + 1),
      index === 0 ? 1800 : 1200,
    );
    return () => clearTimeout(timer);
  }, [step, running, index]);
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
        <div aria-live="polite">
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
              <strong>
                {[0, 35, 164, 237][step]} / 237 · {[0, 15, 69, 100][step]}%
              </strong>
              {step > 0 && (
                <progress
                  aria-label={item.result}
                  max={237}
                  value={[0, 35, 164, 237][step]}
                />
              )}
              <p>
                {t("Synchronous", "同期処理", "Đồng bộ")} →{" "}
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
                {step < 2 ? "Dispatch" : "Worker"}{" "}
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
              reset={() => {
                pause(false);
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
              if (running || paused) pause(!paused);
              else setStep(1);
            }}
          >
            <FiPlay />
            {paused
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
