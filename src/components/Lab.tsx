import { useEffect, useRef, useState } from "react";
import { Workflow } from "./Workflows";
import { labIds, profile, type Translate } from "./profile";
import {
  FiPlay,
  FiGithub,
  FiLink2,
  FiFile,
  FiDatabase,
  FiCpu,
  FiCheckCircle,
} from "react-icons/fi";
const media = import.meta.env.BASE_URL + "e5/",
  updated = import.meta.env.BASE_URL + "e52/";
type DemoProps = { t: Translate };
const commits = [
  "26fc7216a8cc10eb77605a90242ddb76bad2f986",
  "8a6176b791abbf6cc1b33665954e51f6c097f374",
  "d6139294459b87b99b15e156f9b8cd8ebb536216",
  "63ccbc4ab0ddaf24299baa4ecc2d4b3f9edea84f",
];
function evidence(i: number) {
  return [
    "/tree/main/src/tests/Feature",
    "/blob/main/BENCHMARK.md",
    "/tree/main/tests",
    "/blob/main/test_meeting.py",
  ][i].replace("/main/", "/" + commits[i] + "/");
}
const option = (name: string) => new URLSearchParams(location.search).get(name);
function remember(i: number, options: Record<string, string>) {
  const u = new URL(location.href);
  if (u.searchParams.get("project") !== labIds[i] || u.hash !== "#lab") return;
  for (const [k, v] of Object.entries(options)) u.searchParams.set(k, v);
  if (u.href !== location.href) history.replaceState(history.state, "", u);
}
const methods = [
  "test_login_returns_profile_and_tokens",
  "test_like_and_unlike_are_idempotent",
  "test_recommend_assigns_order_and_validates_input_and_authority",
  "test_delete_is_logical_and_removes_link_tables",
];
function Training({ t }: DemoProps) {
  const samples = [
    "HTTP 200 · authority 0 · accessToken + refreshToken",
    "HTTP 201 × 2 · movieGood 1 → 0",
    "HTTP 400 → 204 → 403 · recommendDisplayOrder 3",
    "HTTP 204 · status 2 · " +
      t(
        "6 links cleared",
        "関連6テーブルの紐付けを解除",
        "Đã xóa liên kết ở 6 bảng",
      ) +
      " · HTTP 400",
  ];
  const [step, set] = useState(4);
  useEffect(() => {
    if (step === 4) return;
    const id = setTimeout(() => set(step + 1), 650);
    return () => clearTimeout(id);
  }, [step]);
  return (
    <>
      <div className="section-bar">
        <b>
          {t("Sample replay", "テスト再現", "Mô phỏng kiểm thử")} · {step}/4
        </b>
        <button className="gold" disabled={step < 4} onClick={() => set(0)}>
          <FiPlay /> {t("Replay", "再生", "Phát lại")}
        </button>
      </div>
      <progress
        value={step}
        max={4}
        aria-label={t("Examples", "例", "Ví dụ")}
      />
      {methods.map((name, i) => (
        <div className="testline" key={name}>
          {step > i ? <FiCheckCircle /> : "…"}
          <div>
            {
              [
                t(
                  "Login returns the profile and tokens.",
                  "ログイン後にプロフィールとトークンを取得。",
                  "Đăng nhập trả về hồ sơ và token.",
                ),
                t(
                  "Repeated likes do not create duplicates.",
                  "いいねの重複登録を防止。",
                  "Thích nhiều lần không tạo bản ghi trùng.",
                ),
                t(
                  "Check recommendation order, input and permissions.",
                  "推薦順・入力値・権限を確認。",
                  "Kiểm tra thứ tự, dữ liệu và quyền đề xuất.",
                ),
                t(
                  "Soft-delete a movie and clear related links.",
                  "動画を論理削除し関連付けを解除。",
                  "Xóa mềm video và gỡ liên kết.",
                ),
              ][i]
            }
            <details open={i === 1}>
              <summary>
                {
                  [
                    t("Authentication", "認証", "Xác thực"),
                    t("Idempotency", "冪等性", "Chống trùng"),
                    t(
                      "Validation & permissions",
                      "入力・権限",
                      "Dữ liệu và quyền",
                    ),
                    t("Data integrity", "整合性", "Toàn vẹn dữ liệu"),
                  ][i]
                }
              </summary>
              {[
                t(
                  "Profile and tokens returned",
                  "プロフィールとトークンを取得",
                  "Trả hồ sơ và token",
                ),
                t(
                  "Two likes → 1 record. Unlike → 0.",
                  "いいね2回で1件、解除後0件",
                  "Thích hai lần → 1 bản ghi. Bỏ thích → 0.",
                ),
                t(
                  "Invalid or unauthorized requests rejected",
                  "不正入力・権限不足は拒否",
                  "Từ chối dữ liệu sai hoặc thiếu quyền",
                ),
                t(
                  "Soft deletion, links removed",
                  "論理削除・関連解除",
                  "Xóa mềm và gỡ liên kết",
                ),
              ]
                .slice(i, i + 1)
                .map((value) => (
                  <div key={i} className="sampleCheck">
                    <p>
                      {t("Expected", "期待値", "Kỳ vọng")} · {value}
                    </p>
                    <p className="good">
                      {t("Actual (sample)", "結果（例）", "Thực tế (mẫu)")} ·{" "}
                      {step > i ? "✓ " + samples[i] : "…"}
                    </p>
                  </div>
                ))}
              <a
                className="link"
                href={
                  profile(t).labs[0].url +
                  "/blob/" +
                  commits[0] +
                  "/src/tests/Feature/" +
                  (i ? "Movie" : "Auth") +
                  "ApiTest.php#L" +
                  [11, 21, 31, 40][i]
                }
              >
                <code>{name} ↗</code>
              </a>
            </details>
          </div>
        </div>
      ))}
      <small>
        {t("Recorded suite", "実行済みの全テスト", "Kết quả chạy cả bộ")} ·{" "}
        {t(
          "19 tests · 121 assertions",
          "19 テスト・121 アサーション",
          "19 ca kiểm thử · 121 phép kiểm tra",
        )}
      </small>
    </>
  );
}
const servers = ["Node.js", "Laravel Apache", "artisan serve"],
  values = [
    [43.85, 41.07, 29.99],
    [0.69, 205.36, 1110.42],
    [0.95, 342.45, 1584.01],
  ];
function Benchmark({ t }: DemoProps) {
  const [compare, setCompare] = useState([0, 1]);
  const metrics = ["rps", "p95", "p99"];
  const [metric, set] = useState(() =>
      option("metric") === "p99" ? 2 : option("metric") === "rps" ? 0 : 1,
    ),
    [smoke, switchRun] = useState(() => option("run") === "smoke");
  const limit = [0, 300, 1000][metric],
    scale = [50, 1200, 1800][metric];
  return (
    <>
      <div className="switch">
        {[
          t("Load test", "負荷試験", "Kiểm thử tải"),
          t("Smoke test", "動作確認", "Smoke test"),
        ].map((x, i) => (
          <button
            key={i}
            aria-pressed={smoke === !!i}
            onClick={() => {
              switchRun(!!i);
              remember(1, {
                run: i ? "smoke" : "load",
                metric: metrics[metric],
              });
            }}
          >
            {x}
          </button>
        ))}
      </div>
      {smoke ? (
        <>
          <h3>Node.js · 16/12/2026</h3>
          <p>
            {t(
              "Separate runs: the CLI video lasts 10 seconds. The load test lasts 4 minutes.",
              "動画は別の10秒間の実行です。負荷試験は4分間です。",
              "Video CLI 10 giây và bài tải 4 phút là hai lần chạy riêng.",
            )}
          </p>
          <p>1 VU · 30 s · 65 HTTP · 94/94 ✓ · p95 1.91 ms</p>
          <a className="link" href={updated + "smoke.txt"}>
            {t(
              "0 HTTP failures · Log",
              "HTTPエラー0件・ログ",
              "0 lỗi HTTP · Nhật ký",
            )}{" "}
            ↗
          </a>
        </>
      ) : (
        <>
          <p>02-load · Windows · 21/11/2026 · 30 s ↑ · 3 min · 30 s ↓</p>
          <details className="inset56">
            <summary>
              {t(
                "Compare two servers",
                "2サーバーを比較",
                "So sánh hai máy chủ",
              )}
            </summary>
            <div className="controls">
              {compare.map((v, j) => (
                <label key={j}>
                  {j ? "B" : "A"}{" "}
                  <select
                    value={v}
                    onChange={(ev) => {
                      const next = [...compare];
                      next[j] = Number(ev.target.value);
                      setCompare(next);
                    }}
                  >
                    {servers.map((name, k) => (
                      <option
                        key={name}
                        value={k}
                        disabled={compare[1 - j] === k}
                      >
                        {name}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
            <table>
              <thead>
                <tr>
                  <th>02-load</th>
                  <th>A</th>
                  <th>B</th>
                </tr>
              </thead>
              <tbody>
                {values.map((vs, j) => (
                  <tr key={j}>
                    <th>{["req/s ↑", "p95 ms ↓", "p99 ms ↓"][j]}</th>
                    {compare.map((k) => (
                      <td key={k}>
                        {vs[k]}{" "}
                        {j > 0 &&
                          (vs[k] < (j === 1 ? 300 : 1000) ? "✓ PASS" : "FAIL")}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
          <div className="switch metricTabs">
            {["req/s ↑", "p95 · ms ↓", "p99 · ms ↓"].map((x, i) => (
              <button
                key={x}
                aria-pressed={metric === i}
                onClick={() => {
                  set(i);
                  remember(1, { metric: metrics[i], run: "load" });
                }}
              >
                {x}
              </button>
            ))}
          </div>
          <p>
            {metric === 0
              ? t(
                  "Requests completed per second. Higher is better.",
                  "毎秒のリクエスト処理数。高いほど良好です。",
                  "Số yêu cầu xử lý mỗi giây. Càng cao càng tốt.",
                )
              : (metric === 1 ? "95%" : "99%") +
                t(
                  " of requests completed within the time shown. Lower is better.",
                  " のリクエストが表示時間以内に完了。短いほど良好です。",
                  " yêu cầu hoàn thành trong thời gian hiển thị. Càng thấp càng tốt.",
                )}
          </p>
          {limit > 0 && (
            <small>
              {metric === 1 ? "p95" : "p99"} &lt; {limit} ms
            </small>
          )}
          {servers.map((name, i) => {
            const v = values[metric][i],
              fail = limit > 0 && v >= limit;
            return (
              <div className="measure" key={name}>
                <span>{name}</span>
                <div>
                  <i
                    className={fail ? "over" : ""}
                    style={{ width: (v / scale) * 100 + "%" }}
                  />
                  {limit > 0 && (
                    <em style={{ left: (limit / scale) * 100 + "%" }} />
                  )}
                </div>
                <b className={fail ? "bad" : "good"}>
                  {v.toFixed(2)} {limit > 0 && (fail ? "FAIL" : "PASS")}
                </b>
              </div>
            );
          })}
          <p>
            {t(
              "On this machine, artisan serve exceeded both latency thresholds. This is a development server.",
              "この環境で artisan serve は両方の基準を超えました。開発用サーバーでの測定です。",
              "Trên máy thử nghiệm, máy chủ phát triển artisan serve vượt cả hai ngưỡng độ trễ.",
            )}
          </p>
        </>
      )}
    </>
  );
}
function Invoice({ t }: DemoProps) {
  const original = [
    "Northwind Parts",
    "000185",
    "2026-11-20",
    "USD",
    "1250",
    "100",
    "1350",
  ];
  const seed = [...original];
  seed[1] = "000184";
  const [fields, edit] = useState(seed),
    [status, set] = useState(0);
  const labels = [
    t("Vendor", "取引先", "Nhà cung cấp"),
    t("Invoice number", "請求書番号", "Số hóa đơn"),
    t("Date", "日付", "Ngày"),
    t("Currency", "通貨", "Tiền tệ"),
    t("Subtotal", "小計", "Tạm tính"),
    t("Tax", "税額", "Thuế"),
    t("Total", "合計", "Tổng"),
  ];
  const [focused, focusField] = useState(1);
  const valid = fields.every((x, i) => x === original[i]);
  const input = (i: number) => (
    <label key={i}>
      {labels[i]} · PDF <b>{original[i]}</b>
      <input
        name={"field" + i}
        onFocus={() => focusField(i)}
        disabled={status === 2}
        aria-invalid={fields[i] !== original[i]}
        value={fields[i]}
        onChange={(e) => {
          edit(fields.map((x, j) => (j === i ? e.target.value : x)));
          set(0);
        }}
      />
    </label>
  );
  const matches = fields.filter((x, i) => x === original[i]).length;
  return (
    <div className="split invoice53">
      <div className="wide">
        <strong className={valid ? "good" : "bad"}>
          {matches}/7 ·{" "}
          {valid
            ? t("All fields match", "全項目一致", "Đã khớp")
            : t("Simulated mismatch", "不一致の例", "Sai lệch giả lập")}
        </strong>
        <p>
          {t(
            "The app read 000185 correctly. We entered 000184 manually to demonstrate review.",
            "読取結果は000185です。確認手順の例として手動で000184を入力しました。",
            "Ứng dụng đọc đúng 000185. Số 000184 được nhập sai có chủ đích để minh họa.",
          )}
        </p>
        <a
          className="link"
          href={updated + "invoice.pdf"}
          target="_blank"
          rel="noreferrer"
        >
          Northwind Parts · PDF #000185 ↗
        </a>
      </div>
      <div className="controls wide">
        {[
          "PDF",
          t("Data", "データ", "Dữ liệu"),
          t("History", "履歴", "Lịch sử"),
        ].map((name, i) => (
          <button
            key={i}
            onClick={() => {
              const target = document.getElementById("invoice56-" + i);
              target?.focus({ preventScroll: true });
              target?.scrollIntoView({ block: "center" });
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <div id="invoice56-0" tabIndex={-1} className="paper">
        <h3>Northwind Parts</h3>
        {original.map((x, i) => (
          <p key={i} className={i === focused ? "marked56" : ""}>
            {labels[i]} <b>{x}</b>
          </p>
        ))}
      </div>
      <div id="invoice56-1" tabIndex={-1}>
        <div className="callout">
          {input(1)}
          {fields[1] !== original[1] && (
            <button
              className="link"
              onClick={() => {
                edit(fields.map((x, j) => (j === 1 ? original[1] : x)));
                set(0);
              }}
            >
              {t("Use PDF value", "原本の値を使用", "Dùng số từ PDF")} →
            </button>
          )}
        </div>
        <details className="moreFields">
          <summary>
            {t("Other fields", "その他の項目", "Các trường còn lại")} ·{" "}
            {matches - Number(fields[1] === original[1])}/6
          </summary>
          {[0, 2, 3, 4, 5, 6].map(input)}
        </details>
        <div className="controls">
          <button disabled={!valid || !!status} onClick={() => set(1)}>
            {t("Save correction", "修正を保存", "Lưu chỉnh sửa")}
          </button>
          <button
            className="gold"
            disabled={status !== 1}
            onClick={() => set(2)}
          >
            {t("Approve", "承認", "Duyệt")}
          </button>
          <button
            onClick={() => {
              edit(seed);
              set(0);
            }}
          >
            {t("Reset", "リセット", "Đặt lại")}
          </button>
        </div>
      </div>
      <small className="wide">
        {t(
          "Original extraction · 000185",
          "読取結果 · 000185",
          "Trích xuất ban đầu · 000185",
        )}
      </small>
      <output id="invoice56-2" tabIndex={-1} className="wide">
        {t("Demo history", "操作履歴", "Lịch sử mô phỏng")} · 000184{" "}
        {status >= 1 && "→ 000185"}{" "}
        {status === 2 && t("→ Approved", "→ 承認済み", "→ Đã duyệt")}
      </output>
    </div>
  );
}
// Peak amplitude per 1% of each PCM file, with a 4% visual floor.
const waveforms = {
  en: [
    96, 76, 56, 67, 4, 4, 4, 96, 95, 55, 94, 62, 89, 89, 72, 4, 4, 4, 4, 4, 4,
    4, 59, 57, 46, 53, 8, 4, 4, 56, 58, 52, 48, 47, 47, 39, 4, 4, 4, 4, 4, 4, 4,
    57, 67, 83, 78, 79, 56, 72, 59, 85, 96, 46, 4, 4, 4, 4, 4, 4, 4, 56, 54, 45,
    55, 40, 52, 40, 55, 49, 41, 33, 4, 4, 4, 4, 4, 4, 4, 93, 43, 10, 4, 4, 82,
    76, 66, 59, 87, 64, 73, 80, 95, 4, 4, 4, 4, 4, 4, 4,
  ],
  ja: [
    46, 38, 46, 9, 4, 4, 4, 42, 39, 58, 48, 43, 51, 43, 39, 31, 11, 4, 4, 4, 4,
    4, 64, 50, 4, 4, 4, 4, 64, 38, 32, 30, 31, 36, 32, 4, 4, 4, 4, 4, 4, 4, 4,
    53, 49, 55, 37, 41, 51, 38, 42, 34, 43, 46, 40, 22, 4, 4, 4, 4, 16, 37, 65,
    50, 31, 49, 44, 49, 36, 39, 56, 38, 33, 39, 4, 4, 4, 4, 4, 36, 44, 43, 4, 4,
    4, 30, 60, 44, 39, 53, 46, 71, 40, 42, 38, 47, 4, 4, 4, 4,
  ],
};
const lines = [
  [
    0,
    "David",
    "My name is David. I manage the project for our client.",
    "デイビッドです。お客様のプロジェクトを管理しています。",
    "Tôi là David. Tôi quản lý dự án cho khách hàng.",
  ],
  [
    5.6,
    "Laura",
    "My name is Laura. I work on the engineering team.",
    "ローラです。開発チームの一員です。",
    "Tôi là Laura. Tôi làm việc trong nhóm kỹ thuật.",
  ],
  [
    11,
    "David",
    "Could you send me the updated schedule before Friday?",
    "金曜日までに最新の日程を送ってもらえますか。",
    "Bạn có thể gửi lịch đã cập nhật trước thứ Sáu được không?",
  ],
  [
    15.6,
    "Laura",
    "I will check the dates and send the report this afternoon.",
    "日程を確認して今日の午後に報告書を送ります。",
    "Tôi sẽ kiểm tra và gửi báo cáo vào chiều nay.",
  ],
  [
    20.3,
    "David",
    "Thank you. Let us review the report at three tomorrow.",
    "ありがとう。明日の3時に報告書を確認しましょう。",
    "Cảm ơn. Chúng ta cùng xem báo cáo lúc 3 giờ ngày mai.",
  ],
] as const;
function Meeting({ t }: DemoProps) {
  const player = useRef<HTMLAudioElement>(null);
  const cue = Number(option("cue"));
  const startAt =
    lines[Number.isInteger(cue) && cue >= 1 && cue <= 5 ? cue - 1 : 0][0];
  const [jp, setJp] = useState(() => option("track") === "ja");
  const peaks = jp ? waveforms.ja : waveforms.en;
  const [audioError, fail] = useState(false);
  const resume = useRef(false);
  const pending = useRef<number | null>(startAt || null);
  const [time, seek] = useState<number>(startAt);
  useEffect(() => {
    const stop = () => {
      resume.current = false;
    };
    window.addEventListener("portfolio-navigate", stop);
    return () => window.removeEventListener("portfolio-navigate", stop);
  }, []);
  const active = lines.filter((l) => l[0] <= time).length - 1;
  useEffect(() => {
    remember(3, { track: jp ? "ja" : "en", cue: String(active + 1) });
  }, [jp, active]);
  function playLine(n: number) {
    const a = player.current;
    if (!a || !lines[n]) return;
    const start = lines[n][0];
    seek(start);
    fail(false);
    if (a.readyState < 1) {
      pending.current = start;
      resume.current = true;
      a.load();
      return;
    }
    a.currentTime = start;
    void a.play().catch(() => {
      if (a === player.current) fail(true);
    });
  }
  function switchTrack(nextJp: boolean) {
    fail(false);
    const audio = player.current;
    if (!audio || jp === nextJp) return;
    resume.current = resume.current || !audio.paused;
    audio.pause();
    pending.current = lines[active][0];
    seek(lines[active][0]);
    setJp(nextJp);
  }
  return (
    <>
      <div className="meeting56">
        <div>
          <small aria-live="polite">
            {jp
              ? t(
                  "Sample audio · synthesized Japanese voices",
                  "サンプル音声 · 日本語の合成音声",
                  "Âm thanh mẫu · giọng Nhật tổng hợp",
                )
              : t(
                  "Sample audio · English conversation",
                  "サンプル音声 · 英語の会話",
                  "Âm thanh mẫu · hội thoại tiếng Anh",
                )}
          </small>
          <div className="section-bar">
            <b>{t("Source audio", "原音", "Âm thanh nguồn")}</b>
            <div className="switch">
              {["EN", "JP"].map((x, i) => (
                <button
                  key={x}
                  aria-pressed={jp === !!i}
                  onClick={() => switchTrack(!!i)}
                >
                  {x}
                </button>
              ))}
            </div>
          </div>
          <small>
            →{" "}
            {t("Vietnamese translation", "ベトナム語訳", "Bản dịch tiếng Việt")}
          </small>
          <div aria-hidden="true" className="wave">
            {peaks.map((v, i) => (
              <i
                key={i}
                style={{
                  height: v + "%",
                  background:
                    i / peaks.length < time / 25.765
                      ? "var(--gold)"
                      : "var(--blue)",
                }}
              />
            ))}
          </div>
          <audio
            key={jp ? "ja" : "en"}
            ref={player}
            controls
            preload="metadata"
            onError={() => fail(true)}
            src={media + (jp ? "sample-ja.wav" : "sample.wav")}
            onLoadedMetadata={({ currentTarget }) => {
              if (pending.current !== null) {
                currentTarget.currentTime = pending.current;
                pending.current = null;
              }
              if (resume.current) {
                resume.current = false;
                void currentTarget.play().catch(() => {});
              }
            }}
            onTimeUpdate={(e) => {
              if (pending.current === null) seek(e.currentTarget.currentTime);
            }}
          />
          {audioError && (
            <p role="alert">
              {t(
                "Audio unavailable. Retry the line.",
                "音声を再試行してください。",
                "Không tải được âm thanh. Hãy thử phát lại câu.",
              )}
            </p>
          )}
          <div className="callout currentLine" aria-live="polite">
            <div className="section-bar">
              <b className={active % 2 ? "accent" : "speaker"}>
                {lines[active][1]} · {lines[active][0]}s
              </b>
              <button className="link" onClick={() => playLine(active)}>
                ↻ {t("Replay line", "もう一度", "Nghe lại")}
              </button>
            </div>
            <h3 lang={jp ? "ja" : "en"}>{lines[active][jp ? 3 : 2]}</h3>
            <p lang="vi">{lines[active][4]}</p>
          </div>
          <div className="section-bar">
            <button
              className="link"
              disabled={!active}
              onClick={() => playLine(active - 1)}
            >
              ‹ {t("Previous", "前へ", "Trước")}
            </button>
            <button
              className="link"
              disabled={active === 4}
              onClick={() => playLine(active + 1)}
            >
              {t("Next", "次へ", "Tiếp")} ›
            </button>
          </div>
        </div>
        <details className="transcript">
          <summary>
            {t("Transcript", "文字起こし", "Hội thoại")} · {active + 1}/5
          </summary>
          <div className="cues">
            {lines.map(([start, speaker, en, ja, vi], i) => (
              <button
                key={start}
                aria-pressed={i === active}
                onClick={() => playLine(i)}
                title={t("Play line", "再生", "Phát câu") + " " + (i + 1)}
              >
                <b className={i % 2 ? "accent" : "speaker"}>
                  <FiPlay /> {speaker} · {start}s
                </b>
                <span lang={jp ? "ja" : "en"}>{jp ? ja : en}</span>
                <small lang="vi">{vi}</small>
              </button>
            ))}
          </div>
        </details>
      </div>
    </>
  );
}
const demos = [Training, Benchmark, Invoice, Meeting];
const tabs = ["demo", "architecture", "tests", "video"];
type Section = DemoProps & { i: number };
function Architecture({ t, i }: Section) {
  const [node, set] = useState(i === 2 ? 2 : 0);
  const steps = [
    ["Blade / REST", "Laravel 13", "SQLite / MySQL", "PHPUnit"],
    ["k6", "HTTP", "Node.js / Laravel", "p95 · p99"],
    [
      "PDFium",
      "Windows OCR",
      t("Human review", "目視確認", "Đối chiếu"),
      "SQLite / MySQL",
    ],
    ["WAV", "Faster-Whisper", "Speaker ID", "HY-MT1.5"],
  ][i];
  const desc = [
    [
      t(
        "Submit credentials from the user interface.",
        "画面で認証情報を送信。",
        "Gửi thông tin đăng nhập từ giao diện.",
      ),
      t(
        "Check input, roles and organization boundaries.",
        "入力・権限・組織を検証。",
        "Kiểm tra đầu vào, vai trò và tổ chức.",
      ),
      t(
        "Store user details and relationships.",
        "利用者情報と関連データを保存。",
        "Lưu hồ sơ và quan hệ người dùng.",
      ),
      t(
        "Verify HTTP responses and stored state.",
        "応答と保存内容を検証。",
        "Đối chiếu phản hồi và dữ liệu đã lưu.",
      ),
    ],
    [
      t(
        "Schedule virtual users.",
        "仮想ユーザーを指定。",
        "Lên lịch người dùng ảo.",
      ),
      t(
        "Browse products and place orders.",
        "商品一覧を取得して注文。",
        "Xem sản phẩm và đặt hàng.",
      ),
      t(
        "Serve equivalent endpoints with separate SQLite stores.",
        "同じAPIを別々のSQLiteで処理。",
        "Phục vụ cùng API với các DB SQLite riêng.",
      ),
      t(
        "Check latency against both thresholds.",
        "両方の遅延基準を判定。",
        "So độ trễ với cả hai ngưỡng.",
      ),
    ],
    [
      t(
        "Read the text layer or render a scanned page.",
        "文字を抽出、または画像化。",
        "Đọc lớp chữ hoặc dựng ảnh trang scan.",
      ),
      t(
        "Only for scans. Field rules parse the resulting text.",
        "画像のみOCRを使用。規則で項目を抽出。",
        "Chỉ dùng OCR cho bản scan. Quy tắc nhận diện tách trường từ văn bản.",
      ),
      t(
        "Compare seven fields with the PDF before approval.",
        "承認前に7項目を照合。",
        "Đối chiếu 7 trường với PDF trước khi duyệt.",
      ),
      t(
        "Preserve extraction attempts and reviewed values.",
        "抽出履歴と確認済みの値を保存。",
        "Giữ lịch sử trích xuất và giá trị đã duyệt.",
      ),
    ],
    [
      t("Capture local playback.", "再生音を取得。", "Thu âm thanh đang phát."),
      t(
        "Transcribe speech locally.",
        "端末上で文字起こし。",
        "Chuyển lời nói thành văn bản trên máy.",
      ),
      t(
        "Match enrolled voices or choose manually.",
        "登録音声と照合、または手動選択。",
        "So khớp giọng đã đăng ký hoặc chọn thủ công.",
      ),
      t(
        "Translate into Vietnamese using meeting context.",
        "会議の文脈を使ってベトナム語に翻訳。",
        "Dịch sang tiếng Việt theo ngữ cảnh họp.",
      ),
    ],
  ][i];
  return (
    <>
      <div className="flow">
        {steps.map((x, n) => {
          const Icon = [FiFile, FiCpu, FiCheckCircle, FiDatabase][n];
          return (
            <button key={n} aria-pressed={node === n} onClick={() => set(n)}>
              <Icon />
              {x}
            </button>
          );
        })}
      </div>
      <h3>{steps[node]}</h3>
      <p>{desc[node]}</p>
      <small>
        {[
          [
            "HTTP",
            t("Request", "リクエスト", "Yêu cầu"),
            "SQL",
            t("Response", "レスポンス", "Phản hồi"),
            t("Assertions", "検証", "Phép kiểm tra"),
          ],
          [
            "VUs",
            t("Requests", "リクエスト", "Yêu cầu"),
            "API",
            t("Samples", "サンプル", "Mẫu"),
            "PASS / FAIL",
          ],
          [
            "PDF",
            t("Text / Bitmap", "文字 / 画像", "Văn bản / Ảnh"),
            t("7 fields", "7項目", "7 trường"),
            t("Review", "確認", "Đối chiếu"),
            t("Record", "記録", "Bản ghi"),
          ],
          [
            t("Audio", "音声", "Âm thanh"),
            "PCM",
            t("Text", "テキスト", "Văn bản"),
            t("Speaker + text", "話者と発言", "Người nói và nội dung"),
            "VI",
          ],
        ][i]
          .slice(node, node + 2)
          .join(" → ")}
      </small>
      {i === 2 && node === 2 && <Invoice t={t} />}
    </>
  );
}
function Movie({ t, i }: Section) {
  const [terminal, set] = useState(
      () => i === 0 && option("video") === "phpunit",
    ),
    [time, seek] = useState(0),
    [cc, toggle] = useState(true);
  const src = terminal
    ? updated + "phpunit"
    : i === 2
      ? updated + "review"
      : media + i;
  const cues: [number, string][][] = [
    [
      [
        0,
        t(
          "Browse users in the Japanese application.",
          "ユーザー一覧を確認。",
          "Xem danh sách người dùng trên ứng dụng tiếng Nhật.",
        ),
      ],
      [
        4,
        t(
          "Open the user creation form.",
          "ユーザー登録画面を開きます。",
          "Mở biểu mẫu tạo người dùng.",
        ),
      ],
    ],
    [
      [
        0,
        t(
          "Independent 10 s Node.js smoke run.",
          "別のNode.jsスモークテスト（10秒）。",
          "Lần smoke test riêng 10 giây trên Node.js.",
        ),
      ],
      [
        13,
        t(
          "Review the CLI output.",
          "実行結果を確認。",
          "Đọc kết quả trên terminal.",
        ),
      ],
    ],
    [
      [
        0,
        t(
          "Upload Northwind Parts #000185.",
          "請求書000185を登録。",
          "Tải lên hóa đơn 000185.",
        ),
      ],
      [
        3,
        t(
          "PDFium extracts the correct number.",
          "PDFiumで正しい番号を取得。",
          "PDFium trích xuất đúng số.",
        ),
      ],
      [
        5.6,
        t(
          "Intentionally enter 000184 to demonstrate a mismatch.",
          "確認用に手動で000184に変更。",
          "Chủ động nhập sai 000184 để minh họa.",
        ),
      ],
      [
        8,
        t(
          "Restore 000185, then save the seven fields.",
          "000185に戻し7項目を保存。",
          "Sửa về 000185 và lưu 7 trường.",
        ),
      ],
      [
        10.8,
        t(
          "Approve and inspect extraction history.",
          "承認し抽出履歴を確認。",
          "Duyệt và xem lịch sử trích xuất.",
        ),
      ],
    ],
    [
      [
        0,
        t(
          "Set up the room and participants.",
          "会議と参加者を設定。",
          "Thiết lập phòng và người tham dự.",
        ),
      ],
    ],
    [
      [
        0,
        t(
          "Run the PHPUnit suite on SQLite.",
          "SQLiteでPHPUnitを実行。",
          "Chạy PHPUnit với SQLite.",
        ),
      ],
      [
        8,
        t(
          "Verify authentication and permissions.",
          "認証と権限を検証。",
          "Kiểm tra xác thực và phân quyền.",
        ),
      ],
      [
        15,
        t(
          "Review movie and user tests.",
          "動画・ユーザーのテストを確認。",
          "Kiểm tra video và người dùng.",
        ),
      ],
      [
        24,
        t(
          "19 tests · 121 assertions ✓",
          "19 テスト・121 アサーション ✓",
          "19 ca kiểm thử · 121 phép kiểm tra ✓",
        ),
      ],
    ],
  ];
  const track = cues[terminal ? 4 : i];
  return (
    <>
      {i === 0 && (
        <div className="switch">
          {["UI · 日本語", "PHPUnit"].map((x, n) => (
            <button
              key={n}
              aria-pressed={terminal === !!n}
              onClick={() => {
                set(!!n);
                remember(0, { video: n ? "phpunit" : "ui" });
                seek(0);
              }}
            >
              {x}
            </button>
          ))}
        </div>
      )}
      <video
        key={src}
        controls
        playsInline
        muted
        preload="none"
        aria-label={profile(t).labs[i].title}
        onTimeUpdate={(e) => {
          seek(e.currentTarget.currentTime);
        }}
        poster={src + ".jpg"}
        src={src + ".webm"}
      />
      <div className="controls captions">
        <button aria-pressed={cc} onClick={() => toggle(!cc)}>
          CC
        </button>
        {cc && track.filter((x) => x[0] <= time).slice(-1)[0][1]}
      </div>
      <a
        className="link"
        href={
          i === 2
            ? updated + "approved.png"
            : terminal
              ? src + ".jpg"
              : media + "app" + i + ".jpg"
        }
        target="_blank"
        rel="noreferrer"
      >
        {t("Screenshot", "画面を見る", "Ảnh chụp")} ↗
      </a>
    </>
  );
}
function Project({ i, t }: Section) {
  const item = profile(t).labs[i],
    Demo = demos[i];
  const [tab, set] = useState(() => {
    const q = new URLSearchParams(location.search);
    return q.get("project") === labIds[i]
      ? Math.max(0, tabs.indexOf(q.get("tab") || ""))
      : 0;
  });
  const [shared, share] = useState("");
  function link(n: number) {
    const u = new URL(location.href);
    u.search = new URLSearchParams({
      view: u.searchParams.get("view") || "recruiter",
      lang: t("en", "ja", "vi"),
      project: labIds[i],
      tab: tabs[n],
    }).toString();
    if (tab === n && option("project") === labIds[i])
      for (const k of ["metric", "run", "video", "cue", "track", "practice"]) {
        const val = option(k);
        if (val) u.searchParams.set(k, val);
      }
    u.hash = "lab";
    return u.href;
  }
  const checks = [
    t(
      "19 tests · 121 assertions · 15 API endpoints · 5 screens · 2 Excel workbooks",
      "19件・121アサーション・15 API・5画面・Excel 2冊",
      "19 ca kiểm thử · 121 phép kiểm tra · 15 API · 5 màn hình · 2 bộ Excel",
    ),
    "02-load · p95 < 300 ms · p99 < 1000 ms",
    t("20 tests · 7 fields", "20件・7項目", "20 ca kiểm thử · 7 trường"),
    t(
      "6 tests · Addressing (3), time interpretation (2), note collisions (1)",
      "6件・呼称3件、時間表現2件、メモの重複1件",
      "6 test · Xưng hô (3), thời gian (2), trùng tên ghi chú (1)",
    ),
  ];
  return (
    <article id={"lab-" + i} tabIndex={-1} className="panel lab">
      <div className="section-bar">
        <h3>{item.title}</h3>
        <button
          className="link"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link(tab));
              share("✓");
            } catch {
              share(link(tab));
            }
          }}
        >
          <FiLink2 /> {t("Copy link", "リンクをコピー", "Sao chép")} {shared}
        </button>
      </div>
      <p>{item.stack}</p>
      <div className="switch">
        {[
          t("Demo", "デモ", "Demo"),
          t("Architecture", "システム構成", "Kiến trúc"),
          t("Tests", "テスト結果", "Kiểm thử"),
          t("Video", "デモ動画", "Video"),
        ].map((x, n) => (
          <button
            key={n}
            aria-pressed={tab === n}
            onClick={() => {
              if (tab !== n) {
                window.dispatchEvent(new Event("portfolio-navigate"));
                history.pushState(null, "", link(n));
                set(n);
                share("");
              }
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="demo">
        {tab === 0 ? (
          <Demo t={t} />
        ) : tab === 1 ? (
          <Architecture i={i} t={t} />
        ) : tab === 2 ? (
          <>
            <strong>{checks[i]}</strong>
            {i === 0 && <Workflow t={t} testing />}
            <p>{item.detail}</p>
            {i === 1 && (
              <>
                <table>
                  <thead>
                    <tr>
                      <th>02-load</th>
                      <th>req/s ↑</th>
                      <th>p95 ↓</th>
                      <th>p99 ↓</th>
                    </tr>
                  </thead>
                  <tbody>
                    {servers.map((x, n) => (
                      <tr key={x}>
                        <td>{x}</td>
                        {values.map((v, j) => (
                          <td key={j} className={j && n === 2 ? "bad" : ""}>
                            {v[n]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p>30 s ↑ · 3 min · 30 s ↓ · ms</p>
                <p>Node.js · 16/12/2026 · 1 VU · 30 s · 65 HTTP · 94/94 ✓</p>
              </>
            )}
            {i === 2 && (
              <p>
                {t(
                  "PDF validation, retry, concurrent extraction and correction history.",
                  "PDF検証・再試行・同時処理・修正履歴。",
                  "Kiểm tra PDF, thử lại, trích xuất đồng thời và lịch sử sửa.",
                )}
              </p>
            )}
            {i === 0 && (
              <a href={updated + "phpunit.jpg"} className="link">
                PHPUnit · 16/12/2026 ↗
              </a>
            )}
            <a className="link" href={item.url + evidence(i)}>
              {i === 1
                ? "BENCHMARK.md"
                : t("Test source", "テストコード", "Mã kiểm thử")}{" "}
              ↗
            </a>
            {i === 3 && (
              <a
                className="link"
                href={item.url + "/blob/" + commits[i] + "/test_addressing.py"}
              >
                test_addressing.py ↗
              </a>
            )}
          </>
        ) : (
          <Movie t={t} i={i} />
        )}
      </div>
      <a className="link pinned" href={item.url + evidence(i)}>
        {t("Evidence", "検証資料", "Bằng chứng")} · {commits[i].slice(0, 7)} ↗
      </a>
      <a className="link repo" href={item.url}>
        <FiGithub /> GitHub · {item.url.split("/").pop()} ↗
      </a>
    </article>
  );
}
export function Lab({
  openCase,
  t,
  active,
  engineer,
  choose,
}: DemoProps & {
  openCase: (index: number, proof?: number) => void;
  engineer: boolean;
  active: number | null;
  choose: (n: number) => void;
}) {
  const { labs } = profile(t),
    i = active ?? 0;
  const results = [
    t(
      "19 tests · 121 assertions",
      "19件・121アサーション",
      "19 ca · 121 phép kiểm tra",
    ),
    t(
      "94/94 checks · 30 s smoke",
      "30秒間・94/94件成功",
      "94/94 kiểm tra · 30 giây",
    ),
    t("20 tests · 7 fields reviewed", "20件・7項目", "20 ca · 7 trường"),
    t("6 tests · EN / JP → VI", "6件・英日 → 越", "6 ca · EN / JP → VI"),
  ];
  if (active === null)
    return (
      <section id="lab" className="selectedLab">
        <div className="section-bar">
          <h2>
            {engineer
              ? t("Project Lab", "個人開発", "Dự án cá nhân")
              : t("Selected projects", "制作物", "Dự án tiêu biểu")}
          </h2>
          <button className="link" onClick={() => choose(0)}>
            {t("Open Lab", "ラボを開く", "Mở Lab")} ↗
          </button>
        </div>
        {!engineer && (
          <article className="feature56 panel">
            <div>
              <small>
                {t(
                  "Featured project · Independent lab",
                  "注目の個人開発・独立検証",
                  "Dự án nổi bật · Thử nghiệm độc lập",
                )}
              </small>
              <h3>Laravel Data Workflows</h3>
              <p>
                {t(
                  "Recover from invalid CSV rows and transient API failures without duplicating records.",
                  "CSVの不正行や一時的なAPI障害から重複登録を防ぎながら復旧。",
                  "Khôi phục sau lỗi CSV và lỗi API tạm thời mà không tạo bản ghi trùng.",
                )}
              </p>
              <p className="tech56">Laravel 12 · MySQL · PHPUnit · Xdebug</p>
              <div className="controls">
                <button id="csv56" className="gold" onClick={() => openCase(3)}>
                  {t("Explore CSV", "CSVを見る", "Mở CSV")} →
                </button>
                <button id="api56" onClick={() => openCase(4)}>
                  API →
                </button>
                <a
                  className="link"
                  href="https://github.com/pqthai1912/laravel-data-workflows/tree/6ae2d235837c8e46c5cceff55fabdd578f41f4b5"
                >
                  GitHub ↗
                </a>
              </div>
            </div>
            <div className="inset56">
              <small>
                {t(
                  "Largest import tested",
                  "最大取込件数",
                  "Lần nhập lớn nhất",
                )}
              </small>
              <h3 className="accent">70,000 {t("rows", "件", "dòng")}</h3>
              <p>
                {t("Up to 3 retries", "最大3回再試行", "Tối đa 3 lần thử lại")}{" "}
                · {t("16 workflow tests","業務テスト16件","16 test nghiệp vụ")}
              </p>
              <div className="controls">
                {["Benchmark", "PHPUnit", t("Video", "動画", "Video")].map(
                  (x, i) => (
                    <button
                      className="link"
                      id={"featured56-" + i}
                      key={x}
                      onClick={() => openCase(3, i)}
                    >
                      {x} ↗
                    </button>
                  ),
                )}
              </div>
            </div>
          </article>
        )}
        <div className={engineer ? "cards53 miniLab" : "cards53"}>
          {labs.map((x, n) => (
            <div className="panel labCard54" key={n}>
              <button id={"card-" + n} onClick={() => choose(n)}>
                <small>
                  0{n + 1} / {x.stack}
                </small>
                <strong>{x.title}</strong>
                <span>{x.summary}</span>
                <b>{results[n]}</b>
                <i>{t("View demo", "デモを見る", "Xem demo")} →</i>
              </button>
              <div className="quick54">
                <a href={x.url}>{t("Source", "ソース", "Mã nguồn")} ↗</a>
                {tabs.slice(1).map((tab, index) => (
                  <a
                    key={tab}
                    href={
                      "?view=engineer&lang=" +
                      t("en", "ja", "vi") +
                      "&project=" +
                      labIds[n] +
                      "&tab=" +
                      tab +
                      "#lab"
                    }
                  >
                    {
                      [
                        t("Architecture", "構成", "Kiến trúc"),
                        t("Tests", "テスト", "Kiểm thử"),
                        t("Video", "動画", "Video"),
                      ][index]
                    }
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  return (
    <section id="lab">
      <h2>{t("Project Lab", "個人開発", "Dự án cá nhân")}</h2>
      <button className="link allLab" onClick={() => choose(-1)}>
        ← {t("All projects", "一覧", "Tất cả dự án")} · 0{i + 1}/04
      </button>
      <div className="labGrid">
        <div className="labMenu">
          {labs.map((x, n) => (
            <button
              className="panel"
              key={n}
              aria-pressed={i === n}
              onClick={() => choose(n)}
            >
              <b>
                0{n + 1} · {x.title}
              </b>
              <span>{x.summary}</span>
            </button>
          ))}
        </div>
        <div className="mobilePick">
          <button
            aria-label={t("Previous project", "前の作品", "Dự án trước")}
            onClick={() => choose((i + 3) % 4)}
          >
            ‹
          </button>
          <select
            className="labPick"
            aria-label={t("Project", "プロジェクト", "Dự án")}
            value={i}
            onChange={(e) => choose(+e.target.value)}
          >
            {labs.map((_, n) => (
              <option key={n} value={n}>
                {
                  [
                    "Laravel Testing",
                    "k6 Performance",
                    "Invoice OCR",
                    "Interpreter",
                  ][n]
                }
              </option>
            ))}
          </select>
          <button
            aria-label={t("Next project", "次の作品", "Dự án tiếp")}
            onClick={() => choose((i + 1) % 4)}
          >
            ›
          </button>
        </div>
        <Project key={i} t={t} i={i} />
      </div>
    </section>
  );
}
