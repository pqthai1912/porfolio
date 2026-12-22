import { useState, useEffect } from "react";
import type { Translate } from "./profile";
const base = import.meta.env.BASE_URL + "e55/";
type Report = {
  runs: {
    rows: number;
    median: number;
    p95: number;
    rate: number;
    peak: number;
  }[];
  tests: number;
  assertions: number;
  lines: string;
  coverage: number;
  version: string;
  api: { statuses: (string | number)[]; ok: boolean }[];
};
export function Evidence55({ t, api }: { t: Translate; api: boolean }) {
  const [report, set] = useState<Report>();
  const [error, fail] = useState(false);
  const [tab, choose] = useState(() =>
    Math.max(
      0,
      ["0", "1", "2"].indexOf(
        new URLSearchParams(location.search).get("proof") || "0",
      ),
    ),
  );
  useEffect(() => {
    if (tab === 2 || report) return;
    const controller = new AbortController();
    fetch(base + "report.json", { signal: controller.signal })
      .then((r) => r.json())
      .then(set)
      .catch(() => {
        if (!controller.signal.aborted) fail(true);
      });
    return () => controller.abort();
  }, [tab, report]);
  const name = api ? "api" : "csv";
  const lang = t("en", "ja", "vi");
  return (
    <section className="proof55" id="evidence55" tabIndex={-1}>
      <small>
        {t(
          "Independent lab · recorded results",
          "独立検証・実測結果",
          "Thử nghiệm độc lập · kết quả đã ghi nhận",
        )}
      </small>
      <h3>Laravel Data Workflows</h3>
      <div className="controls">
        {[api ? "HTTP · MySQL" : "Benchmark", "PHPUnit", "Video"].map(
          (label, i) => (
            <button
              key={label}
              aria-pressed={tab === i}
              onClick={() => {
                choose(i);
                const url = new URL(location.href);
                url.searchParams.set("proof", String(i));
                history.replaceState(history.state, "", url);
              }}
            >
              {label}
            </button>
          ),
        )}
        <a
          className="link"
          href="https://github.com/pqthai1912/laravel-data-workflows"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Laravel Data Workflows · GitHub"
        >
          GitHub ↗
        </a>
        <a className="link" href={base + "source.zip"} download>
          {t("Source", "コード", "Mã nguồn")} ↓
        </a>
      </div>
      {tab === 2 ? (
        <video
          controls
          playsInline
          preload="metadata"
          key={lang + name}
          src={base + name + ".webm"}
        >
          <track
            default
            kind="captions"
            srcLang={lang}
            src={base + name + "-" + lang + ".vtt"}
          />
        </video>
      ) : !report ? (
        <p role="status">
          {error
            ? t("Report unavailable", "取得エラー", "Không tải được báo cáo")
            : "…"}
        </p>
      ) : tab === 1 ? (
        <>
          <h4>
            {report.tests} tests · {report.assertions} assertions
          </h4>
          <p>
            PHPUnit · Xdebug · app/ · {report.lines} {t("lines", "行", "dòng")}{" "}
            ({report.coverage}%)
          </p>
          <p>
            {t(
              "CSV validation, rollback, retries, duplicate responses and migration constraints.",
              "CSV検証、ロールバック、再試行、重複応答、移行時の制約。",
              "Kiểm tra CSV, rollback, thử lại, phản hồi trùng và ràng buộc migration.",
            )}
          </p>
          <a className="link" href={base + "coverage.zip"} download>
            HTML · Clover ↓
          </a>
        </>
      ) : api ? (
        <>
          <p>
            {t(
              "Local HTTP service · one initial request and up to three retries. Repeated responses use the same provider and external ID.",
              "ローカルHTTP・初回と最大3回の再試行。提供元と外部IDで重複を防止。",
              "HTTP local · một lần gọi đầu và tối đa ba lần thử lại. Chống trùng bằng nhà cung cấp và ID ngoài.",
            )}
          </p>
          {report.api.map((r, i) => (
            <p className="line54" key={i}>
              {r.statuses.join(" → ")} <b>{r.ok ? "UPSERT" : "STOP"}</b>
            </p>
          ))}
        </>
      ) : (
        <>
          <p>
            {t(
              "60k example · invalid date at row 32,014. Full rollback saves 0. Continuing independent batches saves 59,000. Repair adds 1,000. Replay adds 0.",
              "6万件中32,014行目の日付エラー。全件取消は0件、独立バッチ継続で59,000件、修正で1,000件追加。再送で追加なし。",
              "Ví dụ 60.000 dòng · sai ngày tại dòng 32.014. Hoàn tác toàn bộ lưu 0. Tiếp tục các lô độc lập lưu 59.000. Sửa lỗi thêm 1.000. Nạp lại thêm 0.",
            )}
          </p>
          <p>
            {t(
              "20 timed imports per size · 2 warm-ups · 1,000 per batch · single transaction",
              "各サイズ20回・予熱2回・1,000件ずつ・単一トランザクション",
              "20 lượt đo mỗi cỡ · 2 lượt làm nóng · 1.000 dòng/lô · một giao dịch",
            )}
          </p>
          <div className="flow55">
            {report.runs.map((r) => (
              <div key={r.rows}>
                <strong>
                  {r.rows / 1000}k · {r.median} ms
                </strong>
                <br />
                p95 · {r.p95} ms
                <br />
                {r.rate} {t("rows/s", "行/秒", "dòng/s")} · {r.peak} MiB
              </div>
            ))}
          </div>
          <p>
            {t(
              "Median time and throughput · peak PHP memory. Concurrent local workloads affect timings.",
              "時間と処理量は中央値、メモリは最大値。同時負荷の影響があります。",
              "Thời gian và tốc độ trung vị · bộ nhớ PHP cao nhất. Tác vụ chạy song song ảnh hưởng kết quả.",
            )}
          </p>
        </>
      )}
      {report && (
        <small>
          {report.version} ·{" "}
          <a href={base + "report.json"} download>
            JSON ↓
          </a>
        </small>
      )}
    </section>
  );
}
