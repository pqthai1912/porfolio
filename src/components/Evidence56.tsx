import { useEffect, useRef, useState } from "react";
import type { Translate } from "./profile";
import { base56, param, remember56 } from "./evidenceState";

type Run = {
  rows: number;
  size: number;
  policy: string;
  median: number;
  p95: number;
  rate: number;
  peak: number;
  phases: Record<string, number>;
};
type Report = {
  runs: Run[];
  tests: number;
  assertions: number;
  lines: string;
  coverage: number;
  version: string;
  api: {
    statuses: (string | number)[];
    delays: number[];
    reason: string;
    properties: number;
  }[];
};
type Chapter = { cmd: string; at: number; labels: string[] };
type Props = { t: Translate };
const langs = ["en", "ja", "vi"];
const archive = import.meta.env.BASE_URL + "e55/";
function Walkthrough({ t, name }: { name: string } & Props) {
  const el = useRef<HTMLVideoElement>(null);
  const [chapters, set] = useState<Chapter[]>([]);
  const [error, failed] = useState(false);
  const [active, select] = useState(
    Math.max(0, ["1", "2", "3", "4"].indexOf(param("chapter") || "1")),
  );
  const [caption, choose] = useState(param("caption") || "");
  const [copied, copy] = useState("");
  const lang = langs.includes(caption) ? caption : t("en", "ja", "vi");
  const [mobile] = useState(() => matchMedia("(max-width:720px)").matches);
  const initial = useRef(active);
  useEffect(() => {
    const ac = new AbortController();
    fetch(base56 + name + ".json", { signal: ac.signal })
      .then((r) => r.json())
      .then(set)
      .catch(() => {
        if (!ac.signal.aborted) failed(true);
      });
    return () => ac.abort();
  }, [name]);
  useEffect(() => {
    const video = el.current;
    if (!video) return;
    const sync = () => {
      for (const track of Array.from(video.textTracks))
        track.mode = track.language === lang ? "showing" : "disabled";
    };
    sync();
    video.addEventListener("loadedmetadata", sync);
    return () => video.removeEventListener("loadedmetadata", sync);
  }, [lang]);
  function chapter(i: number) {
    select(i);
    copy("");
    remember56({ chapter: String(i + 1) }, "evidence55");
  }
  const command = chapters[active]?.cmd;
  return (
    <>
      <div className="compare56">
        <div>
          <video
            className="clip56"
            controls
            playsInline
            preload="metadata"
            ref={el}
            onError={() => failed(true)}
            onLoadedMetadata={(e) => {
              e.currentTarget.currentTime = initial.current * 6;
            }}
            onTimeUpdate={(e) => {
              const n = Math.min(
                3,
                Math.floor(e.currentTarget.currentTime / 6),
              );
              if (n !== active) chapter(n);
            }}
            src={base56 + name + (mobile ? "-m" : "") + ".webm"}
          >
            {langs.map((l) => (
              <track
                key={l}
                default={l === lang}
                label={l === "ja" ? "JP" : l.toUpperCase()}
                kind="captions"
                srcLang={l}
                src={base56 + name + "-" + l + ".vtt"}
              />
            ))}
          </video>
          <div className="section-bar">
            <button
              className="link"
              onClick={() => {
                const v = el.current;
                if (v?.requestFullscreen)
                  void v
                    .requestFullscreen()
                    .catch(() => window.open(v.src, "_blank", "noopener"));
                else if (v) window.open(v.src, "_blank", "noopener");
              }}
            >
              {t("Expand", "拡大", "Phóng lớn")} ↗
            </button>
            <div className="switch">
              {langs.map((l) => (
                <button
                  key={l}
                  aria-pressed={lang === l}
                  onClick={() => {
                    choose(l);
                    remember56({ caption: l }, "evidence55");
                  }}
                >
                  {l === "ja" ? "JP" : l.toUpperCase()}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="chapters56">
          <h4>
            {t("Transcript", "字幕一覧", "Lời dẫn")} · {active + 1}/4
          </h4>
          {chapters.map(({ at, labels }, i) => (
            <button
              key={at}
              aria-pressed={i === active}
              onClick={() => {
                if (el.current) {
                  el.current.currentTime = at;
                  chapter(i);
                  void el.current.play().catch(() => failed(true));
                }
              }}
            >
              00:{String(at).padStart(2, "0")} {labels[langs.indexOf(lang)]}
            </button>
          ))}
          {command && (
            <>
              <pre>{command}</pre>
              <button
                className="link"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(command);
                    copy("✓");
                  } catch {
                    copy(command);
                  }
                }}
              >
                {t("Copy command", "コマンドをコピー", "Sao chép lệnh")}{" "}
                {copied}
              </button>
            </>
          )}
        </div>
      </div>
      {error && (
        <p role="alert">
          {t(
            "Media unavailable",
            "動画を取得できません",
            "Không tải được video",
          )}
        </p>
      )}
      <small>
        {t(
          "Selected CLI output · Waiting time omitted. Use --fresh only in the disposable lab. It clears evaluations and import receipts.",
          "CLI出力の抜粋・待ち時間を省略。--fresh は評価と取込履歴を消去するため検証環境専用です。",
          "Trích kết quả CLI, đã lược thời gian chờ. --fresh xóa đánh giá và lịch sử nhập, chỉ dùng trong lab riêng.",
        )}
      </small>
    </>
  );
}

function Matrix({ t, runs }: { runs: Run[] } & Props) {
  const [size, resize] = useState(
    [500, 1000, 2000].includes(Number(param("batchSize")))
      ? Number(param("batchSize"))
      : 1000,
  );
  const [scope, change] = useState(
    param("scope") === "batch" ? "batch" : "all",
  );
  const selected = runs.filter((r) => r.size === size && r.policy === scope);
  const max = Math.max(...runs.map((r) => r.p95));
  return (
    <>
      <p>
        {t(
          "60k rows · Invalid date at row 32,014. Full rollback saves 0. Independent batches save 59,000. Repair adds 1,000. Replay adds 0.",
          "6万件・32,014行目の日付エラー。全件取消は0件、独立バッチで59,000件、修正で1,000件追加。再送で追加なし。",
          "60.000 dòng · Ngày sai tại dòng 32.014. Hoàn tác toàn bộ lưu 0. Lô độc lập lưu 59.000. Sửa lỗi thêm 1.000. Nạp lại thêm 0.",
        )}
      </p>
      <h4>
        {t(
          "Valid CSV · import time",
          "正常なCSV・処理時間",
          "CSV hợp lệ · thời gian nhập",
        )}
      </h4>
      <div className="controls">
        <label>
          {t("Batch size", "バッチサイズ", "Cỡ lô")}{" "}
          <select
            value={size}
            onChange={(e) => {
              resize(+e.target.value);
              remember56({ batchSize: e.target.value }, "evidence55");
            }}
          >
            {[500, 1000, 2000].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label>
          {t("Transaction", "トランザクション", "Giao dịch")}{" "}
          <select
            value={scope}
            onChange={(e) => {
              change(e.target.value);
              remember56({ scope: e.target.value }, "evidence55");
            }}
          >
            <option value="all">{t("Whole file", "全件", "Cả tệp")}</option>
            <option value="batch">{t("By batch", "分割", "Theo lô")}</option>
          </select>
        </label>
      </div>
      <p>
        <span className="link">━ {t("Median", "中央値", "Trung vị")}</span>{" "}
        <span className="accent">━ p95</span> ms ↓
      </p>
      <div className="flow55">
        {selected.map((r) => (
          <div key={r.rows}>
            <strong>{r.rows / 1000}k</strong>
            <p>
              {r.median} / {r.p95} ms
            </p>
            {[r.median, r.p95].map((v, j) => (
              <div className="track56" key={j}>
                <i
                  className={j ? "p95" : ""}
                  style={{ width: (v / max) * 100 + "%" }}
                />
              </div>
            ))}
            <small>
              {r.rate} {t("rows/s", "行/秒", "dòng/s")} · {r.peak} MiB
            </small>
            <details>
              <summary>
                {t("Median stages", "処理別中央値", "Trung vị từng bước")}
              </summary>
              {Object.values(r.phases).map((v, k) => (
                <p key={k}>
                  {
                    t(
                      "Hash|Read|Validate|Lookup|Write|Commit",
                      "ハッシュ|読取|検証|検索|書込|確定",
                      "Băm|Đọc|Kiểm tra|Tra khóa|Ghi|Commit",
                    ).split("|")[k]
                  }{" "}
                  · {v} ms
                </p>
              ))}
            </details>
          </div>
        ))}
      </div>
      <small>
        {t(
          "18 configurations · 2 warm-ups + 20 timed runs each. Shared Windows lab, one PHP process, flush=2, binary log off. Compare within this run only.",
          "18構成・各2回予熱＋20回計測。Windows共有環境・PHP単一プロセス、flush=2、バイナリログ無効。同一実験内で比較。",
          "18 cấu hình · 2 lượt làm nóng + 20 lượt đo mỗi cấu hình. Windows dùng chung, một tiến trình PHP, flush=2, tắt binary log. Chỉ so trong đợt này.",
        )}
      </small>
      <p>
        <a href={base56 + "matrix.jsonl"} download>
          396 {t("raw runs", "件の生データ", "lượt gốc")} ↓
        </a>
      </p>
    </>
  );
}
export function Evidence56({ t, api }: Props & { api: boolean }) {
  const [report, set] = useState<Report>();
  const [error, fail] = useState(false);
  const [key, retry] = useState(0);
  const [tab, choose] = useState(() =>
    Math.max(0, ["0", "1", "2"].indexOf(param("proof") || "0")),
  );
  const [shared, share] = useState("");
  const name = api ? "api" : "csv";
  useEffect(() => {
    const ac = new AbortController();
    fetch(base56 + "report.json", { signal: ac.signal })
      .then((r) => {
        if (!r.ok) throw Error();
        return r.json();
      })
      .then(set)
      .catch(() => {
        if (!ac.signal.aborted) fail(true);
      });
    return () => ac.abort();
  }, [key]);
  const locate = (i: number) =>
    remember56(
      { case: name, pane: "evidence", proof: String(i) },
      "evidence55",
    );
  return (
    <section className="proof55" id="evidence55" tabIndex={-1}>
      <small>
        {t(
          "Independent lab · recorded results",
          "独立検証・実測結果",
          "Thử nghiệm độc lập · kết quả đã ghi nhận",
        )}
      </small>
      <div className="section-bar">
        <h3>Laravel Data Workflows</h3>
        <button
          className="link"
          onClick={async () => {
            locate(tab);
            try {
              await navigator.clipboard.writeText(location.href);
              share("✓");
            } catch {
              share(location.href);
            }
          }}
        >
          {t("Share results", "結果を共有", "Chia sẻ kết quả")} {shared}
        </button>
      </div>
      <div className="controls">
        {[
          api ? "HTTP · MySQL" : "Benchmark",
          "PHPUnit",
          t("Video", "動画", "Video"),
        ].map((label, i) => (
          <button
            key={label}
            aria-pressed={i === tab}
            onClick={() => {
              share("");
              choose(i);
              locate(i);
            }}
          >
            {label}
          </button>
        ))}
        <a
          className="link"
          href="https://github.com/pqthai1912/laravel-data-workflows/tree/6ae2d235837c8e46c5cceff55fabdd578f41f4b5"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub · E5.6 ↗ · Laravel Data Workflows"
        >
          GitHub · E5.6 ↗
        </a>
        <a className="link" href={base56 + "source.zip"} download>
          {t("Source", "コード", "Mã nguồn")} E5.6 ↓
        </a>
      </div>
      {tab === 2 ? (
        <Walkthrough name={name} t={t} />
      ) : !report ? (
        error ? (
          <button
            onClick={() => {
              fail(false);
              retry(key + 1);
            }}
          >
            {t(
              "Report unavailable · Retry",
              "取得失敗・再試行",
              "Không tải được báo cáo · Thử lại",
            )}
          </button>
        ) : (
          "…"
        )
      ) : tab === 1 ? (
        <>
          <h4>
            {report.tests} tests · {report.assertions} assertions
          </h4>
          <div className="flow55">
            <div>
              <strong>{report.tests - 2}</strong>{" "}
              {t("workflow tests", "業務テスト", "test nghiệp vụ")}
            </div>
            <div>
              <strong>2</strong>{" "}
              {t(
                "Laravel starter tests",
                "Laravel標準テスト",
                "test mẫu Laravel",
              )}
            </div>
          </div>
          <p>
            PHPUnit · Xdebug · app/ · {report.lines} {t("lines", "行", "dòng")}{" "}
            ({report.coverage}%)
          </p>
          <progress aria-label="app/" max={100} value={report.coverage} />
          <p>
            {t(
              "Migrations and CLI wiring are outside the coverage scope.",
              "マイグレーションとCLIの設定は対象外。",
              "Phạm vi coverage không gồm migration và phần nối lệnh CLI.",
            )}
          </p>
          <div className="controls">
            <a href={base56 + "DataTest.php.txt"}>DataTest.php ↗</a>
            <a href={base56 + "WorkflowTest.php.txt"}>WorkflowTest.php ↗</a>
            <a href={base56 + "coverage.zip"} download>
              HTML · Clover ↓
            </a>
          </div>
          <small>
            E5.5 ·{" "}
            <a href={archive + "report.json"} download>
              9 tests · 39 assertions · 88% ↓
            </a>{" "}
            ·{" "}
            <a href="https://github.com/pqthai1912/laravel-data-workflows/tree/7577e3a7b262c86143a6e38363f2f019585a444e/tests/Feature">
              7577e3a ↗
            </a>
          </small>
        </>
      ) : api ? (
        <>
          <p>
            {t(
              "One initial request and up to three retries. Replays upsert the same provider and external ID.",
              "初回と最大3回の再試行。同じ提供元と外部IDで重複防止。",
              "Một lần gọi đầu và tối đa ba lần thử lại. Ghi theo nhà cung cấp và ID ngoài để tránh trùng.",
            )}
          </p>
          {report.api.map((r, i) => (
            <div className="inset56" key={i}>
              <b>{r.statuses.join(" → ")}</b>
              <p>
                {r.reason} · {t("Properties", "物件数", "Bản ghi")}{" "}
                {r.properties}
              </p>
              {!!r.delays.length && (
                <small>
                  {t("Retry delays", "待機", "Chờ thử lại")} ·{" "}
                  {r.delays.join(" / ")} ms
                </small>
              )}
            </div>
          ))}
          <details>
            <summary>Retry-After · HTTP 429 / 503</summary>
            <p>
              {t(
                "Backoff starts at 50 ms and doubles. The local wait is capped at 3 seconds. Timeout and connection errors have separate labels.",
                "50msから倍増、上限は3秒。接続失敗とタイムアウトを区別。",
                "Bắt đầu từ 50 ms và tăng gấp đôi. Giới hạn chờ 3 giây trong lab. Phân biệt timeout và lỗi kết nối.",
              )}
            </p>
          </details>
        </>
      ) : (
        <Matrix t={t} runs={report.runs} />
      )}
      {report && (
        <p>
          <small>
            {report.version} ·{" "}
            <a href={base56 + "report.json"} download>
              JSON ↓
            </a>{" "}
            ·{" "}
            <a href={archive + "report.json"} download>
              E5.5 ↓
            </a>
          </small>
        </p>
      )}
    </section>
  );
}
