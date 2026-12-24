import { useState, useRef } from "react";
import {
  FiPrinter,
  FiCalendar,
  FiZap,
  FiFileText,
  FiUsers,
  FiArrowRight,
  FiCopy,
  FiDownload,
  FiGithub,
  FiLinkedin,
  FiPhone,
  FiCode,
} from "react-icons/fi";
import { FaLaravel, FaVuejs, FaDatabase, FaAws } from "react-icons/fa";
import {
  translate,
  languages,
  type Language,
  cv,
  cvFilename,
  email,
  github,
  profile,
  type Translate,
} from "./profile";
import { CaseStudies } from "./CaseStudies";
import { Credentials } from "./Credentials";
import { Workflow } from "./Workflows";
import { Lab } from "./Lab";

type Props = {
  lab: number | null;
  setLab: (n: number, practice?: number) => void;
  go: (id: string) => void;
  t: Translate;
  open: (i: number | null, proof?: number) => void;
  download: string;
  selected: number | null;
  engineer: boolean;
};
const skills: [string, string, number[], typeof FiCode][][] = [
  [
    [
      "Laravel",
      "PHP · REST APIs · Queues · Transactions · Migrations",
      [1, 2],
      FaLaravel,
    ],
    ["CakePHP", "PHP · SQL · S3 · Third-party APIs", [0], FiCode],
    ["Vue.js", "Inertia · JavaScript · HTML · CSS", [1], FaVuejs],
    ["MySQL", "SQL · EXPLAIN · ROW_NUMBER() · Locking", [0, 2], FaDatabase],
    ["PostgreSQL", "SQL", [], FaDatabase],
    ["PHPUnit", "Test design · Mocks · Regression · Code coverage", [], FiCode],
    ["AWS S3", "ListObjects · Pagination", [0], FaAws],
    ["jQuery", "JavaScript · UI", [2], FiCode],
  ],
  [
    ["PHPUnit", "Laravel · HTTP · Validation", [0], FiCode],
    ["k6", "Node.js · Apache · Laravel", [1], FiCode],
    ["OCR", "PDFium · SQLite · FastAPI", [2], FaDatabase],
    ["Faster-Whisper", "HY-MT1.5 · llama.cpp", [3], FiCode],
  ],
  [
    ["AI", "OpenAI Codex · Claude Code · Antigravity · Cursor", [], FiCode],
    ["PDF", "dompdf · Laravel queues", [1], FiCode],
    ["DevOps", "Docker · Linux · Git", [], FiCode],
    ["Automation", "AppSheet · Apps Script", [], FiCode],
  ],
];
export default function PortfolioSections({
  t,
  open,
  selected,
  lab,
  setLab,
  go,
  engineer,
  download,
}: Props) {
  const { nav, projects, labs } = profile(t);
  const preview = useRef<HTMLDialogElement>(null);
  const [printLang, printIn] = useState<Language>("en");
  const pt = translate(printLang);
  const printed = profile(pt);
  const [group, setGroup] = useState<number>(
    () => Number(history.state?.group) || 0,
  );
  const [skill, setSkill] = useState(() =>
    history.state?.skill !== undefined
      ? Number(history.state.skill)
      : window.matchMedia("(max-width: 720px)").matches
        ? -1
        : 0,
  );
  const [copied, copy] = useState("");

  const dates = t(
    "Feb 2023 – Oct 2026",
    "2023年2月〜2026年10月",
    "02/2023 – 10/2026",
  );
  const stats = [
    [
      FiZap,
      t("30 min → 0.3 s", "30分 → 0.3秒", "30 phút → 0,3 giây"),
      t(
        "SQL optimization",
        "SQLクエリの高速化",
        "Tối ưu một truy vấn SQL",
      ),
      t(
        "Historical result · 6,000×",
        "過去の実績 · 6,000倍",
        "Dự án trước đây · 6.000×",
      ),
    ],
    [
      FaDatabase,
      t("50k–70k rows", "5万〜7万件", "50–70 nghìn dòng"),
      t("CSV imports", "CSV取り込み", "Nhập CSV"),
      t("1,000 rows per batch", "1バッチ1,000件", "1.000 dòng mỗi lô"),
    ],
    [
      FiFileText,
      t("237 pages", "237ページ", "237 trang PDF"),
      t("Background PDF export", "PDFの非同期出力", "Chuyển sang xử lý nền"),
      t(
        "Avoided a 30-second request timeout",
        "30秒のタイムアウトを回避",
        "Tránh giới hạn 30 giây của yêu cầu",
      ),
    ],
    [
      FiUsers,
      t("3 teammates", "3名", "3 đồng nghiệp"),
      t("Technical mentoring", "チームメンバーの育成", "Hướng dẫn kỹ thuật"),
      t(
        "Independent in under a month",
        "1か月未満で独り立ち",
        "Làm việc độc lập sau chưa đầy một tháng",
      ),
    ],
  ] as const;
  const experience = (
    <section id="experience" key="experience">
      <h2>{nav.experience}</h2>
      <div className="panel work">
        <div>
          <h3>Briswell Viet Nam Co., Ltd</h3>
          <strong className="accent">Full-stack Developer</strong>
          <p>
            <FiCalendar /> {dates}
          </p>
        </div>
        <div>
          {[1, 0, 2].map((i) => (
            <details
              key={i}
              name="jobs"
              id={"job-" + i}
              open={
                i === 1 && new URLSearchParams(location.search).has("schema")
              }
            >
              <summary>
                <b>
                  {projects[i].title}
                  <small>
                    {projects[i].dates}{" "}
                    <span className="teamSize">· {projects[i].teamSize}</span>
                  </small>
                  <span className="tech56">{projects[i].stack}</span>
                  <em>
                    {
                      [
                        t(
                          "SQL: 30 min → 0.3 s · Property APIs with up to 3 retries",
                          "SQL 30分 → 0.3秒・API再試行は最大3回",
                          "SQL 30 phút → 0,3 giây · API thử lại tối đa 3 lần",
                        ),
                        t(
                          "50k–70k CSV rows · 237-page PDF exports",
                          "CSV 5万〜7万件・PDF 237ページ",
                          "CSV 50–70 nghìn dòng · PDF 237 trang",
                        ),
                        t(
                          "I chose locking strategies to protect stock during simultaneous updates.",
                          "ロックで在庫の同時更新を制御。",
                          "Dùng khóa để bảo vệ dữ liệu tồn kho khi cập nhật đồng thời.",
                        ),
                      ][i]
                    }
                  </em>
                  {i === 1 && (
                    <span className="ba56">
                      {t(
                        "I worked directly with Japanese business analysts to clarify evaluation rules and design database tables.",
                        "日本のBAと直接、評価ルールを確認し、テーブルを設計しました。",
                        "Tôi làm việc trực tiếp với BA Nhật để làm rõ quy tắc đánh giá và thiết kế bảng dữ liệu.",
                      )}
                    </span>
                  )}
                </b>
              </summary>
              <div className="contributions54">
                <p>
                  <strong>
                    {t(
                      "Context & outcome",
                      "背景・成果",
                      "Bối cảnh và kết quả",
                    )}
                  </strong>
                  {projects[i].detail}
                </p>
                {projects[i].contributions?.map(({ label, text }) => (
                  <p className="workContribution" key={label}>
                    <strong>{label}</strong>
                    {text}
                  </p>
                ))}
              </div>
              <button
                id={"work-case-" + i}
                className="link"
                onClick={() => open(i)}
              >
                {projects[i].name} <FiArrowRight />
              </button>
              {i !== 2 && (
                <button
                  id={"work-data-" + i}
                  className="link"
                  onClick={() => open(i === 1 ? 3 : 4)}
                >
                  {i === 1
                    ? t("CSV import", "CSV取り込み", "Nhập CSV")
                    : t("API sync", "API連携", "Đồng bộ API")}{" "}
                  ↗
                </button>
              )}
              {i === 1 && (
                <details
                  className="schema54"
                  id="schema55"
                  open={new URLSearchParams(location.search).has("schema")}
                >
                  <summary>
                    {t(
                      "Schema & migrations",
                      "DB設計・マイグレーション",
                      "Lược đồ và migration",
                    )}
                  </summary>
                  <Workflow t={t} />
                </details>
              )}
            </details>
          ))}
        </div>
      </div>
      <div className="quality quality54">
        <h3>
          {t(
            "Quality & reliability",
            "品質と信頼性",
            "Chất lượng và độ tin cậy",
          )}
        </h3>
        <p>
          {t(
            "I designed test cases from business requirements, wrote and ran PHPUnit tests locally, reviewed code coverage and fixed failures.",
            "業務要件からテストケースを設計し、PHPUnitのテストを作成してローカルで実行しました。カバレッジを確認し、失敗の原因を調べて修正しました。",
            "Tôi tự thiết kế ca kiểm thử từ yêu cầu nghiệp vụ, viết và chạy PHPUnit trên local, xem độ bao phủ mã nguồn và điều tra, khắc phục lỗi.",
          )}
        </p>
        <ol className="steps56">
          {t(
            "Requirements|Test design|Data & mocks|PHPUnit|Debugging|Regression",
            "要件|テスト設計|データ・モック|PHPUnit|デバッグ|回帰テスト",
            "Yêu cầu|Thiết kế test|Dữ liệu và mock|PHPUnit|Gỡ lỗi|Hồi quy",
          )
            .split("|")
            .map((x) => (
              <li key={x}>{x}</li>
            ))}
        </ol>
        <div className="practices54">
          {[
            [
              t("Investigate", "原因調査", "Điều tra"),
              t(
                "Trace production failures with exception logs.",
                "例外ログから本番障害を追跡。",
                "Tìm nguyên nhân lỗi production qua log ngoại lệ.",
              ),
            ],
            [
              t("Verify", "検証", "Xác minh"),
              t(
                "Check boundaries, permissions and business rules.",
                "境界値・権限・業務ルールを検証。",
                "Kiểm tra biên, phân quyền và nghiệp vụ.",
              ),
            ],
            [
              t("Prevent regressions", "回帰防止", "Ngăn lỗi tái diễn"),
              t(
                "Repeat automated and manual checks after fixes.",
                "修正後に自動・手動で再検証。",
                "Chạy lại kiểm thử tự động và thủ công sau khi sửa.",
              ),
            ],
          ].map(([title, body]) => (
            <div key={title}>
              <b>{title}</b>
              <p>{body}</p>
            </div>
          ))}
        </div>
        <h3 id="mentoring">
          {t(
            "Teamwork & mentoring",
            "チーム支援と育成",
            "Làm việc nhóm và hướng dẫn",
          )}
        </h3>
        <p>
          {t(
            "I helped three teammates work independently in under a month.",
            "3名が1か月未満で自立して業務を担当できるよう支援しました。",
            "Tôi hướng dẫn 3 đồng nghiệp làm việc độc lập trong chưa đầy một tháng.",
          )}
        </p>
        <details id="practice" className="testPractice">
          <summary>
            {t(
              "How I designed and ran tests",
              "テスト設計から検証まで",
              "Quy trình thiết kế và thực hiện kiểm thử",
            )}
          </summary>
          <p>
            {t(
              "I independently designed positive and negative cases for business rules, permissions, boundary values, exceptions and regressions.",
              "業務ルールや権限に関する正常系・異常系に加え、境界値、例外処理、回帰テストのケースを自分で設計しました。",
              "Tôi tự thiết kế ca kiểm thử hợp lệ và không hợp lệ cho quy tắc nghiệp vụ, phân quyền, giá trị biên, xử lý ngoại lệ và kiểm thử hồi quy.",
            )}
          </p>
          <p>
            {t(
              "I prepared data with SQL scripts, database seeders or copies of sample records that matched each workflow. I mocked dependencies to keep tests isolated and protect real data.",
              "業務フローに合わせてSQLスクリプト、シーダー、既存のサンプルレコードの複製でテストデータを準備しました。実データへの影響を防ぐため、依存先をモックに置き換えました。",
              "Tôi chuẩn bị dữ liệu bằng script SQL, seeder hoặc bản sao của bản ghi mẫu phù hợp với từng luồng nghiệp vụ. Tôi dùng mock để cô lập các thành phần phụ thuộc và tránh ảnh hưởng đến dữ liệu thật.",
            )}
          </p>
          <p>
            {t(
              "Under our QA process, the team also verified predefined cases manually in development and production.",
              "社内のQA手順に従い、チームで事前に定めたケースを開発環境と本番環境で手動検証しました。",
              "Theo quy trình QA của công ty, nhóm còn kiểm tra thủ công trên môi trường phát triển và production theo các ca kiểm thử đã định sẵn.",
            )}
          </p>
        </details>
        <div className="proof">
          <button className="link" id="tests56" onClick={() => open(3, 1)}>
            Laravel Data Workflows · PHPUnit ↗
          </button>
          <button className="link" id="mocking55" onClick={() => setLab(0, 4)}>
            {t(
              "Explore dependency mocking",
              "モックの活用",
              "Xem cách dùng mock",
            )}{" "}
            ↗
          </button>
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              id={"quality-" + i}
              className="link"
              onClick={() => setLab(i, i === 0 ? 2 : i === 1 ? 0 : undefined)}
            >
              {i === 0
                ? t(
                    "View test case design",
                    "テスト設計を見る",
                    "Xem thiết kế ca kiểm thử",
                  )
                : i === 1
                  ? t(
                      "View API load testing",
                      "k6 · 負荷試験",
                      "k6 · Kết quả tải",
                    )
                  : t(
                      "Explore invoice validation",
                      "請求書の検証",
                      "Kiểm tra hóa đơn",
                    )}{" "}
              ↗
            </button>
          ))}
        </div>
      </div>
    </section>
  );
  const evidence = (
    <section id="skills" key="skills">
      <h2>
        {t("Skills & languages", "スキル・語学力", "Kỹ năng và ngoại ngữ")}
      </h2>
      <div className="skills-body">
        <div>
          <div className="switch">
            {[
              t("Professional", "業務", "Công việc"),
              t("Personal", "個人", "Cá nhân"),
              t("Tools", "ツール", "Công cụ"),
            ].map((x, i) => (
              <button
                key={i}
                aria-pressed={group === i}
                onClick={() => {
                  setGroup(i);
                  setSkill(0);
                }}
              >
                {x}
              </button>
            ))}
          </div>
          {skills[group].map(([name, stack, links, Icon], i) => (
            <div key={name} className="panel evidence">
              <button
                aria-expanded={skill === i}
                onClick={() => setSkill(skill === i ? -1 : i)}
              >
                <Icon /> {name}
                <span>{skill === i ? "−" : "+"}</span>
              </button>
              {skill === i && (
                <div>
                  <p>{stack}</p>
                  {group === 2 && name === "AI" && (
                    <p>
                      {t(
                        "I used AI tools to generate, debug and refactor code. I reviewed and tested the output myself.",
                        "コード生成、デバッグ、リファクタリングにAIを活用し、生成されたコードは自分でレビューしてテストしました。",
                        "Tôi dùng AI để tạo mã, gỡ lỗi và tái cấu trúc, sau đó tự rà soát và kiểm thử mã được tạo.",
                      )}
                    </p>
                  )}
                  {group === 0 && name === "PHPUnit" && (
                    <button
                      className="link"
                      id="skill-test"
                      data-group={group}
                      data-skill={i}
                      onClick={() => setLab(0, 4)}
                    >
                      PHPUnit · 04 ↗
                    </button>
                  )}
                  {group === 0 && name === "Laravel" && (
                    <button
                      id="skill-csv"
                      className="link"
                      data-group={group}
                      data-skill={i}
                      onClick={() => open(3)}
                    >
                      CSV ↗
                    </button>
                  )}
                  {links.map((n) => (
                    <button
                      key={n}
                      id={"skill-" + group + "-" + i + "-" + n}
                      data-group={group}
                      data-skill={i}
                      className="link"
                      onClick={() => {
                        if (group !== 1) return open(n);
                        setLab(n, n === 0 ? 2 : n === 1 ? 0 : undefined);
                        requestAnimationFrame(() =>
                          document
                            .getElementById("lab-" + n)
                            ?.focus({ preventScroll: true }),
                        );
                      }}
                    >
                      {group === 1 ? labs[n].title : projects[n].title}{" "}
                      <FiArrowRight />
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        <div className="panel spoken">
          <h3>{t("Languages", "語学力", "Ngoại ngữ")}</h3>
          <p>
            {t("Japanese", "日本語", "Tiếng Nhật")} <b>JLPT N4</b>
          </p>
          <small>
            {t("Studying toward N3", "N3に向けて勉強中", "Đang học N3")}
          </small>
          <p>
            {t("English", "英語", "Tiếng Anh")} <b>CEFR B1</b>
          </p>
          <small>
            Cambridge B1 Preliminary (PET) · 142
            <br />
            Cambridge Assessment English
          </small>
          <div className="skillHint">
            <b>
              {t(
                "Japanese team collaboration",
                "日本側との協業",
                "Phối hợp với đội ngũ Nhật Bản",
              )}
            </b>
            <p>
              {t(
                "Worked directly with Japanese business analysts to clarify employee evaluation requirements and design database tables.",
                "日本のBAと直接連携し、人事評価の要件を整理してデータベースを設計しました。",
                "Tôi làm việc trực tiếp với BA Nhật để phân tích yêu cầu đánh giá nhân viên và thiết kế cơ sở dữ liệu.",
              )}
            </p>
            <button
              className="link"
              id="collab55"
              onClick={() => go("schema55")}
            >
              {t("Schema decisions", "DB設計", "Thiết kế dữ liệu")} →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
  const cases = (
    <CaseStudies
      key="projects"
      projects={projects}
      t={t}
      index={selected}
      select={open}
      schema={() => go("schema55")}
    />
  );
  const experiments = (
    <Lab
      key="lab"
      t={t}
      openCase={open}
      engineer={engineer}
      active={lab}
      choose={setLab}
    />
  );
  return (
    <>
      {!engineer && (
        <div className="wrap brief">
          <div className="section-bar">
            <h2>{t("Highlights", "実績概要", "Thành tích nổi bật")}</h2>
            <button
              className="link"
              onClick={() => {
                printIn(t("en", "ja", "vi") as Language);
                preview.current?.showModal();
              }}
            >
              <FiPrinter /> {t("Print profile", "印刷・PDF保存", "In hồ sơ")}
            </button>
          </div>
          <div className="metrics panel">
            {stats.map(([Icon, num, label, note], i) => (
              <button
                key={label}
                id={"metric-" + i}
                onClick={() => (i === 3 ? go("mentoring") : open([0, 3, 1][i]))}
              >
                <Icon />
                <span>
                  <b>{num}</b> {label}
                  <small>{note}</small>
                  <em>
                    {
                      [
                        t("View SQL case", "SQL事例", "Xem SQL"),
                        t("Explore CSV", "CSV取り込み", "Xem nhập CSV"),
                        t("Queue workflow", "キュー処理", "Quy trình Queue"),
                        t("Mentoring", "育成", "Hướng dẫn"),
                      ][i]
                    }{" "}
                    →
                  </em>
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
      <dialog
        className="printDialog"
        aria-label={t("Print profile", "印刷", "In hồ sơ")}
        ref={preview}
      >
        <div className="section-bar">
          <div className="switch">
            {languages.map((l) => (
              <button
                key={l}
                aria-pressed={l === printLang}
                onClick={() => printIn(l)}
              >
                {l === "ja" ? "JP" : l.toUpperCase()}
              </button>
            ))}
          </div>
          <button className="gold" onClick={() => window.print()}>
            <FiPrinter />{" "}
            {t("Print / Save PDF", "印刷・PDF保存", "In / Lưu PDF")}
          </button>
          <button onClick={() => preview.current?.close()}>
            {t("Close", "閉じる", "Đóng")} ×
          </button>
        </div>
        <small className="printHint">
          {t("One-page summary", "1ページの概要", "Tóm tắt một trang")} ·{" "}
          <a href={cv} download={cvFilename}>
            {download}
          </a>
        </small>
        <div className="printProfile" lang={printLang}>
          <h1>Phan Quang Thai</h1>
          <h2>PHP Full-stack Developer</h2>
          <p>
            Ho Chi Minh City · {email} · {github}
          </p>
          <h3>
            Briswell Viet Nam Co., Ltd ·{" "}
            {pt(
              "Feb 2023 – Oct 2026",
              "2023年2月〜2026年10月",
              "02/2023 – 10/2026",
            )}
          </h3>
          {printed.projects.map((x) => (
            <div key={x.title}>
              <h4>
                {x.title} · {x.dates} · {x.teamSize}
              </h4>
              <p>{x.printDetail ?? x.detail}</p>
            </div>
          ))}
          <h3>
            {pt(
              "Teamwork & quality",
              "チーム支援・品質",
              "Hướng dẫn và chất lượng",
            )}
          </h3>
          <p>
            {pt(
              "I designed and ran PHPUnit tests for business rules, permissions, edge cases and regressions, reviewed coverage and investigated failures. I mentored three developers.",
              "業務ルール、権限、境界値、回帰テストを設計し、PHPUnitで実行。カバレッジ確認と原因調査を行い、開発者3名を指導しました。",
              "Tôi thiết kế và chạy PHPUnit cho nghiệp vụ, phân quyền, giá trị biên và hồi quy, xem độ bao phủ và điều tra lỗi. Tôi hướng dẫn 3 lập trình viên.",
            )}
          </p>
          <h3>{printed.nav.skills}</h3>
          <p>
            PHP · Laravel · CakePHP · Vue.js · MySQL · PostgreSQL · REST APIs ·
            AWS S3 · PHPUnit · Git
          </p>
          <h3>
            {pt(
              "Education & languages",
              "学歴・語学力",
              "Học vấn và ngoại ngữ",
            )}
          </h3>
          <p>
            Ton Duc Thang University ·{" "}
            {pt(
              "Software Engineering",
              "ソフトウェア工学",
              "Kỹ thuật phần mềm",
            )}{" "}
            · 2019–2023
          </p>
          <p>JLPT N4 · Cambridge B1 Preliminary (PET) · 142</p>
          <h3>{pt("Selected work", "制作物", "Dự án tiêu biểu")}</h3>
          <p>
            {pt(
              "Laravel · 19 tests · 121 assertions",
              "Laravel · 19件・121アサーション",
              "Laravel · 19 ca · 121 phép kiểm tra",
            )}{" "}
            / k6 · 94/94
          </p>
          <p>https://pqthai1912.github.io/porfolio/</p>
        </div>
      </dialog>
      {engineer
        ? [cases, experiments, evidence, experience]
        : [experience, evidence, experiments, selected !== null ? cases : null]}
      <Credentials t={t} />
      <footer id="contact">
        <div className="wrap">
          <h2>{t("Let’s talk", "お問い合わせ", "Liên hệ với tôi")}</h2>
          <a href={"mailto:" + email}>{email}</a>{" "}
          <button
            aria-label={t("Copy email", "メールをコピー", "Sao chép email")}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(email);
                copy("✓");
              } catch {
                copy(
                  t(
                    "Select email to copy",
                    "選択してコピー",
                    "Chọn email để sao chép",
                  ),
                );
              }
            }}
          >
            {copied || <FiCopy />}
          </button>
          <div className="actions">
            <a className="gold" href={"mailto:" + email}>
              {t("Email me", "メール", "Gửi email")} ↗
            </a>
            <a href={cv} download={cvFilename}>
              <FiDownload />
              {download}
            </a>

            <a href={github}>
              <FiGithub /> GitHub
            </a>
            <a href="https://www.linkedin.com/in/pqthai1912/">
              <FiLinkedin /> LinkedIn
            </a>
            <a href="tel:+84763666147">
              <FiPhone /> +84 763 666 147
            </a>
          </div>
          <p>© {new Date().getFullYear()} Phan Quang Thai</p>
        </div>
      </footer>
    </>
  );
}
