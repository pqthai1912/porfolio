import { useEffect, useRef, useState } from "react";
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
const methods = [
  "test_login_returns_profile_and_tokens",
  "test_like_and_unlike_are_idempotent",
  "test_recommend_assigns_order_and_validates_input_and_authority",
  "test_delete_is_logical_and_removes_link_tables",
];
function Training({ t }: DemoProps) {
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
            <a
              className="link"
              href={
                profile(t).labs[0].url +
                "/blob/main/src/tests/Feature/" +
                (i ? "Movie" : "Auth") +
                "ApiTest.php"
              }
            >
              <code>{name} ↗</code>
            </a>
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
  const [metric, set] = useState(1),
    [smoke, switchRun] = useState(false);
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
            onClick={() => switchRun(!!i)}
          >
            {x}
          </button>
        ))}
      </div>
      {smoke ? (
        <>
          <h3>Node.js · 16/12/2026</h3>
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
          <div className="switch">
            {["req/s ↑", "p95 · ms ↓", "p99 · ms ↓"].map((x, i) => (
              <button
                key={x}
                aria-pressed={metric === i}
                onClick={() => set(i)}
              >
                {x}
              </button>
            ))}
          </div>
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
          <p>{profile(t).labs[1].detail}</p>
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
  const valid = fields.every((x, i) => x === original[i]);
  return (
    <div className="split">
      <div className="paper">
        <h3>Northwind Parts</h3>
        <a href={updated + "invoice.pdf"} target="_blank" rel="noreferrer">
          PDF #000185 ↗
        </a>
        <hr />
        {original.map((x, i) => (
          <p key={i}>
            {labels[i]} <b>{x}</b>
          </p>
        ))}
      </div>
      <div>
        <b className={valid ? "good" : "bad"}>
          {valid
            ? t("All fields match", "全項目一致", "Đã khớp 7 trường")
            : t(
                "Simulated mismatch · Check the PDF",
                "不一致の例・原本と照合",
                "Sai lệch giả lập · Kiểm tra PDF",
              )}
        </b>
        {fields.map((x, i) => (
          <label key={i}>
            {labels[i]}
            <input
              name={"field" + i}
              disabled={status === 2}
              aria-invalid={x !== original[i]}
              value={x}
              onChange={(e) => {
                edit(fields.map((v, j) => (j === i ? e.target.value : v)));
                set(0);
              }}
            />
          </label>
        ))}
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
      <output className="wide">
        {t("Demo history", "操作履歴", "Lịch sử mô phỏng")} · 000184{" "}
        {status >= 1 && "→ 000185"}{" "}
        {status === 2 && t("→ Approved", "→ 承認済み", "→ Đã duyệt")}
      </output>
    </div>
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
  const [jp, setJp] = useState(false);
  const resume = useRef(false);
  const pending = useRef<number | null>(null);
  const [time, seek] = useState(0);
  useEffect(() => {
    const stop = () => {
      resume.current = false;
    };
    window.addEventListener("portfolio-navigate", stop);
    return () => window.removeEventListener("portfolio-navigate", stop);
  }, []);
  const active = lines.filter((l) => l[0] <= time).length - 1;
  function switchTrack(nextJp: boolean) {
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
      <div className="section-bar">
        <b>{t("Audio & captions", "音声と字幕", "Âm thanh và phụ đề")}</b>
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
      <div className="cues">
        {lines.map(([start, speaker], i) => (
          <button
            key={start}
            aria-pressed={i === active}
            onClick={() => {
              if (player.current) {
                seek(start);
                if (player.current.readyState < 1) {
                  pending.current = start;
                  resume.current = true;
                  player.current.load();
                  return;
                }
                player.current.currentTime = start;
                void player.current.play().catch(() => {});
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
  const [terminal, set] = useState(false),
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
      <div className="controls">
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
          <>
            {i === 3 && (
              <small>
                {t(
                  "Sample audio · synthesized Japanese voices",
                  "日本語は合成音声",
                  "Âm thanh mẫu · giọng Nhật tổng hợp",
                )}
              </small>
            )}
            <Demo t={t} />
          </>
        ) : tab === 1 ? (
          <Architecture i={i} t={t} />
        ) : tab === 2 ? (
          <>
            <strong>{checks[i]}</strong>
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
            <a
              className="link"
              href={
                item.url +
                [
                  "/tree/main/src/tests/Feature",
                  "/blob/main/BENCHMARK.md",
                  "/tree/main/tests",
                  "/blob/main/test_meeting.py",
                ][i]
              }
            >
              {i === 1
                ? "BENCHMARK.md"
                : t("Test source", "テストコード", "Mã kiểm thử")}{" "}
              ↗
            </a>
            {i === 3 && (
              <a
                className="link"
                href={item.url + "/blob/main/test_addressing.py"}
              >
                test_addressing.py ↗
              </a>
            )}
          </>
        ) : (
          <Movie t={t} i={i} />
        )}
      </div>
      <a className="link repo" href={item.url}>
        <FiGithub /> GitHub · {item.url.split("/").pop()} ↗
      </a>
    </article>
  );
}
export function Lab({
  t,
  active,
  choose,
}: DemoProps & {
  engineer: boolean;
  active: number | null;
  choose: (n: number) => void;
}) {
  const { labs } = profile(t),
    i = active ?? 0;
  return (
    <section id="lab">
      <h2>{t("Project Lab", "個人開発", "Dự án cá nhân")}</h2>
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
        <select
          className="labPick"
          aria-label={t("Project", "プロジェクト", "Dự án")}
          value={i}
          onChange={(e) => choose(+e.target.value)}
        >
          {labs.map((x, n) => (
            <option key={n} value={n}>
              {x.title}
            </option>
          ))}
        </select>
        <Project key={i} t={t} i={i} />
      </div>
    </section>
  );
}
