import { useEffect, useRef, useState } from "react";
import { labIds, profile, type Translate } from "./profile";
import { FiPlay, FiCheckCircle, FiGithub, FiLink2 } from "react-icons/fi";
const media = import.meta.env.BASE_URL + "e5/";
type DemoProps = { t: Translate };
function Training({ t }: DemoProps) {
  const [step, set] = useState(4);
  useEffect(() => {
    if (step === 4) return;
    const timer = setTimeout(() => set(step + 1), 600);
    return () => clearTimeout(timer);
  }, [step]);
  return (
    <>
      <div className="section-bar">
        <b>PHPUnit · 15 APIs · 5 UI</b>
        <button className="gold" disabled={step < 4} onClick={() => set(0)}>
          <FiPlay />
          {t("Replay sample", "再生", "Phát lại")}
        </button>
      </div>
      {[
        "login_returns_profile_and_tokens",
        "like_and_unlike_are_idempotent",
        "recommend_assigns_order_and_validates_input_and_authority",
        "delete_is_logical_and_removes_link_tables",
      ].map((test, i) => (
        <div key={test} className="testline">
          {step > i ? <FiCheckCircle /> : "…"} {test.replace(/_/g, " ")}
        </div>
      ))}
      <small aria-live="polite">
        {step === 4 ? "18 tests · 114 assertions" : step + " / 4"}
      </small>
    </>
  );
}
function Benchmark({ t }: DemoProps) {
  const [metric, set] = useState(0);
  const labels = ["req/s", "p95 · ms", "p99 · ms"];
  const values = [
    [43.85, 41.07, 29.99],
    [0.69, 205.36, 1110.42],
    [0.95, 342.45, 1584.01],
  ][metric];
  return (
    <>
      <div className="switch">
        {labels.map((x, i) => (
          <button key={i} aria-pressed={metric === i} onClick={() => set(i)}>
            {x}
          </button>
        ))}
      </div>
      {["Node.js", "Laravel Apache", "artisan serve"].map((x, i) => (
        <div className="bar" key={x}>
          {x}
          <i style={{ width: (values[i] / Math.max(...values)) * 100 + "%" }} />
          <b>{values[i].toFixed(2)}</b>
        </div>
      ))}
      <small>02-load · Windows · 21/11/2026</small>
      <p>
        {t(
          "artisan serve missed both latency thresholds.",
          "開発サーバーは両方の遅延基準を超過しました。",
          "artisan serve vượt cả hai ngưỡng độ trễ.",
        )}
      </p>
    </>
  );
}
function Invoice({ t }: DemoProps) {
  const [approved, set] = useState(false);
  const [id, edit] = useState("000184");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        set(true);
      }}
    >
      <div className="paper">
        <b>INVOICE #000185</b>
        <span>2026-01-15</span>
        <hr />
        Web development × 1 <b>25,000,000 VND</b>
      </div>
      <label>
        {t("OCR · Invoice number", "OCR · 請求書番号", "OCR · Số hóa đơn")}
        <input
          inputMode="numeric"
          pattern="[0-9]{6}"
          required
          maxLength={6}
          value={id}
          disabled={approved}
          onChange={(e) => edit(e.target.value)}
        />
      </label>
      <small aria-live="polite">
        {id !== "000185"
          ? t(
              "Check against the original.",
              "原本を確認してください。",
              "Đối chiếu với hóa đơn gốc.",
            )
          : "000184 → " + id}
      </small>
      {approved ? (
        <button
          type="button"
          className="link"
          onClick={() => {
            set(false);
            edit("000184");
          }}
        >
          ✓ {t("Approved · Reset", "承認済み · リセット", "Đã duyệt · Đặt lại")}
        </button>
      ) : (
        <button className="gold" disabled={id !== "000185"}>
          {t("Approve sample", "サンプルを承認", "Duyệt mẫu")}
        </button>
      )}
    </form>
  );
}
const peaks = [
  97, 87, 81, 80, 17, 4, 4, 97, 97, 60, 96, 88, 94, 94, 29, 4, 4, 4, 4, 4, 4,
  76, 75, 67, 72, 24, 4, 4, 75, 76, 66, 69, 68, 68, 43, 4, 4, 4, 4, 4, 4, 75,
  71, 90, 73, 88, 74, 84, 76, 92, 98, 67, 4, 4, 4, 4, 4, 4, 74, 71, 73, 73, 57,
  72, 62, 74, 69, 67, 58, 21, 4, 4, 4, 4, 4, 4, 96, 65, 5, 4, 4, 90, 81, 76, 78,
  93, 78, 85, 97, 56, 4, 4, 4, 4, 4, 4,
];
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
  const [jp, set] = useState(false);
  const [time, seek] = useState(0);
  const active = lines.filter((l) => l[0] <= time).length - 1;
  return (
    <>
      <div className="section-bar">
        <b>
          {t("EN audio · Captions", "英語音声 · 字幕", "Âm thanh EN · Phụ đề")}
        </b>
        <div className="switch">
          {["EN", "JP"].map((x, i) => (
            <button key={x} aria-pressed={jp === !!i} onClick={() => set(!!i)}>
              {x}
            </button>
          ))}
        </div>
      </div>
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
        ref={player}
        controls
        preload="none"
        src={media + "sample.wav"}
        onTimeUpdate={(e) => seek(e.currentTarget.currentTime)}
      />
      <div className="cues">
        {lines.map(([start, speaker], i) => (
          <button
            key={start}
            aria-pressed={i === active}
            onClick={() => {
              if (player.current) {
                player.current.currentTime = start;
                void player.current.play();
              }
            }}
          >
            {speaker} · {start}s
          </button>
        ))}
      </div>
      <p>{lines[active][jp ? 3 : 2]}</p>
      <small>{lines[active][4]}</small>
    </>
  );
}
const demos = [Training, Benchmark, Invoice, Meeting];
const architecture = [
  ["UI / REST", "Laravel 13", "SQLite / MySQL", "PHPUnit"],
  ["k6", "HTTP", "Node.js / Laravel", "p95 · p99"],
  ["PDFium", "Windows OCR", "FastAPI", "SQLite / MySQL"],
  ["WAV", "Faster-Whisper", "Speaker ID", "HY-MT1.5", "VI"],
];
function Project({ t, i }: { t: Translate; i: number }) {
  const item = profile(t).labs[i],
    Demo = demos[i];
  const [tab, set] = useState(0);
  const descriptions = [
    t(
      "Laravel · Browse users and open the create form",
      "Laravel · ユーザー一覧と登録フォーム",
      "Laravel · Danh sách và biểu mẫu thêm người dùng",
    ),
    t(
      "k6 · Live CLI output, 10 s smoke test on Node.js",
      "k6 · Node.jsでの10秒間のスモークテスト",
      "k6 · Đầu ra CLI từ smoke test 10 giây với Node.js",
    ),
    t(
      "Invoice · Extract PDF fields, edit and approve",
      "請求書 · PDF抽出、修正、承認",
      "Hóa đơn · Trích xuất trường PDF, sửa và duyệt",
    ),
    t(
      "Interpreter · Set up the meeting and participants",
      "会議通訳 · 会議と参加者の設定",
      "Thông dịch · Thiết lập cuộc họp và người tham dự",
    ),
  ];
  const evidence = [
    t(
      "Login, access rules, data validation and organization isolation. Two Excel test suites accompany the API and UI.",
      "認証・権限・入力検証・組織間分離。APIと画面のテスト仕様書は2冊です。",
      "Đăng nhập, phân quyền, kiểm tra đầu vào và cách ly tổ chức. Hai bộ test Excel cho API và giao diện.",
    ),
    t(
      "02-load · 30 s ramp-up, 3 min hold, 30 s ramp-down. Separate local smoke check on Node.js, 1 VU for 30 s · 58 requests, 0 HTTP failures.",
      "02-load · 30秒増加、3分維持、30秒減少。別のNode.js確認では1 VU、30秒、58リクエスト、HTTP失敗0件。",
      "02-load · Tăng tải 30 giây, giữ 3 phút, giảm 30 giây. Smoke test riêng với Node.js · 1 VU, 30 giây, 58 yêu cầu, 0 lỗi HTTP.",
    ),
    t(
      "Sample PDF → extraction → manual correction → approval. The demo uses a deliberately mismatched invoice number.",
      "サンプルPDFから抽出・修正・承認。デモでは意図的に請求書番号を変えています。",
      "PDF mẫu → trích xuất → sửa thủ công → duyệt. Demo cố tình cho số hóa đơn lệch để thử thao tác sửa.",
    ),
    t(
      "David and Laura · English sample with prepared JP and VI captions. Audio stays on your device.",
      "DavidとLauraの英語音声。日越字幕は作成済みです。",
      "Giọng mẫu tiếng Anh của David và Laura kèm phụ đề Nhật và Việt soạn sẵn.",
    ),
  ];
  const checks = [
    "18 tests · 114 assertions · 2 Excel workbooks",
    "02-load · p95 < 300 ms · p99 < 1000 ms · artisan serve ✕",
    "19 tests · 7 " + t("fields", "項目", "trường"),
    t(
      "5 tests · speaker changes and timed captions",
      "5テスト · 話者交代と字幕",
      "5 bài kiểm thử · chuyển người nói và phụ đề",
    ),
  ];
  return (
    <>
      <div className="switch">
        {[
          "Demo",
          t("Architecture", "構成", "Kiến trúc"),
          t("Tests", "テスト", "Kiểm thử"),
          "Video",
        ].map((x, n) => (
          <button key={n} aria-pressed={tab === n} onClick={() => set(n)}>
            {x}
          </button>
        ))}
      </div>
      <div className="demo">
        {tab === 0 ? (
          <>
            <small className="source-label">
              {
                [
                  t("Test replay", "テスト再現", "Phát lại kiểm thử"),
                  t(
                    "Measured results · Windows",
                    "実測値 · Windows",
                    "Số đo thực tế · Windows",
                  ),
                  t(
                    "Simulation · sample invoice",
                    "操作例 · 請求書",
                    "Mô phỏng · hóa đơn mẫu",
                  ),
                  t(
                    "Sample recording · prepared captions",
                    "音声サンプル · 作成済み字幕",
                    "Ghi âm mẫu · phụ đề soạn sẵn",
                  ),
                ][i]
              }
            </small>
            <Demo t={t} />
          </>
        ) : tab === 1 ? (
          <>
            <small>{item.stack}</small>
            <div className="flow">
              {architecture[i].map((x) => (
                <b key={x}>{x}</b>
              ))}
            </div>
            <p>{item.detail}</p>
          </>
        ) : tab === 2 ? (
          <>
            <strong>{checks[i]}</strong>
            <p>{evidence[i]}</p>
            <p>{item.detail}</p>
            {item.url && (
              <a className="link" href={item.url}>
                <FiGithub /> GitHub ↗
              </a>
            )}
          </>
        ) : (
          <>
            <a
              href={media + "app" + i + (i === 2 ? ".png" : ".jpg")}
              target="_blank"
              rel="noreferrer"
              className="link"
            >
              {i === 1
                ? t("Benchmark report", "測定結果", "Bảng kết quả")
                : t("Product screenshot", "画面イメージ", "Ảnh ứng dụng")}{" "}
              ↗
              <img
                src={media + "app" + i + (i === 2 ? ".png" : ".jpg")}
                alt={item.title}
              />
            </a>
            <strong>{descriptions[i]}</strong>
            <video
              aria-label={descriptions[i]}
              controls
              muted
              playsInline
              preload="none"
              poster={media + i + ".jpg"}
              src={media + i + ".webm"}
            />
            <small>
              {t(
                "Silent walkthrough · sample data",
                "操作例 · 無音",
                "Minh họa thao tác · không âm thanh",
              )}
            </small>
          </>
        )}
      </div>
    </>
  );
}
export function Lab({
  t,
  engineer,
  active,
  choose,
}: DemoProps & {
  engineer: boolean;
  active: number | null;
  choose: (n: number) => void;
}) {
  const { labs } = profile(t);
  const [compact, set] = useState(
    () => matchMedia("(max-width: 900px)").matches,
  );
  useEffect(() => {
    const query = matchMedia("(max-width: 900px)");
    const update = () => set(query.matches);
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const full = engineer && !compact;

  return (
    <section id="lab">
      <h2>{t("Engineering Lab", "個人開発", "Dự án cá nhân")}</h2>
      <div className="lab-grid">
        {labs.map((x, i) => {
          const expanded = full
            ? true
            : active === i || (active === null && engineer && i === 0);
          return (
            <article
              id={"lab-" + i}
              tabIndex={-1}
              key={i}
              className="panel lab"
            >
              <h3>
                {full ? (
                  <>
                    <span className="accent">0{i + 1}</span> {x.title}
                  </>
                ) : (
                  <button
                    aria-expanded={expanded}
                    onClick={() => {
                      choose(expanded ? -1 : i);
                    }}
                  >
                    <span className="accent">0{i + 1}</span> {x.title}{" "}
                    <span>{expanded ? "−" : "+"}</span>
                  </button>
                )}
              </h3>
              <p>{x.summary}</p>
              {expanded && (
                <a
                  className="lab-anchor"
                  href={
                    "?view=" +
                    (engineer ? "engineer" : "recruiter") +
                    "&lang=" +
                    t("en", "ja", "vi") +
                    "&project=" +
                    labIds[i] +
                    "#lab"
                  }
                  aria-label={
                    t("Direct link", "直接リンク", "Liên kết trực tiếp") +
                    " · " +
                    x.title
                  }
                >
                  <FiLink2 />
                </a>
              )}
              {expanded && <Project t={t} i={i} />}
            </article>
          );
        })}
      </div>
    </section>
  );
}
