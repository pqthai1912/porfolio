import { useState } from "react";
import {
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
import { cv, email, github, profile, type Translate } from "./profile";
import { CaseStudies } from "./CaseStudies";
import { Credentials } from "./Credentials";
import { Lab } from "./Lab";

type Props = {
  lab: number | null;
  setLab: (n: number) => void;
  go: (id: string) => void;
  t: Translate;
  open: (i: number | null) => void;
  download: string;
  selected: number | null;
  engineer: boolean;
};
const skills: [string, string, number[], typeof FiCode][][] = [
  [
    ["Laravel", "PHP · Queues · Transactions · REST APIs", [1, 2], FaLaravel],
    ["CakePHP", "PHP · SQL · Pagination", [0], FiCode],
    ["Vue.js", "Inertia · JavaScript · HTML · CSS", [1], FaVuejs],
    ["MySQL", "SQL · EXPLAIN · Locking", [0, 2], FaDatabase],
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
    ["AI", "Cursor · Codex · Claude Code", [1], FiCode],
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
  const [group, setGroup] = useState(0);
  const [skill, setSkill] = useState(0);
  const [copied, copy] = useState("");

  const stats = [
    [
      FiCalendar,
      "3+",
      t("years experience", "年の開発経験", "năm kinh nghiệm"),
    ],
    [
      FiZap,
      "6,000×",
      t("faster SQL query", "SQL高速化", "tốc độ truy vấn SQL"),
    ],
    [FiFileText, "237", t("pages per PDF", "ページのPDF", "trang PDF")],
    [
      FiUsers,
      "3",
      t("teammates onboarded", "名の育成", "đồng nghiệp được hướng dẫn"),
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
            <FiCalendar /> 02/2023 – 10/2026
          </p>
        </div>
        <div>
          {[1, 0, 2].map((i) => (
            <details key={i} name="jobs">
              <summary>
                <b>
                  {projects[i].title}
                  <em>
                    {
                      [
                        t(
                          "Cut one query from 30 minutes to 0.3 seconds.",
                          "クエリを30分から0.3秒に短縮。",
                          "Giảm thời gian một truy vấn từ 30 phút xuống 0,3 giây.",
                        ),
                        t(
                          "Moved a 237-page PDF export past the 30-second request limit using background jobs.",
                          "237ページのPDFを非同期出力し、30秒の制限を回避。",
                          "Dùng tác vụ nền để xuất PDF 237 trang vượt giới hạn 30 giây.",
                        ),
                        t(
                          "Used database locks to protect concurrent inventory updates.",
                          "ロックで在庫の同時更新を制御。",
                          "Dùng khóa để bảo vệ dữ liệu tồn kho khi cập nhật đồng thời.",
                        ),
                      ][i]
                    }
                  </em>
                </b>
                <span>{projects[i].stack}</span>
              </summary>
              <small>{projects[i].dates}</small>
              <p>{projects[i].detail}</p>
              <button className="link" onClick={() => open(i)}>
                {projects[i].name} <FiArrowRight />
              </button>
            </details>
          ))}
        </div>
      </div>
      <div className="quality">
        <h3>
          {t(
            "Quality & reliability",
            "品質と信頼性",
            "Chất lượng và độ tin cậy",
          )}
        </h3>
        <p>
          {t(
            "I investigate production issues and check fixes against business rules and edge cases.",
            "本番障害を調査し、業務ルールと境界条件に照らして修正を検証します。",
            "Tôi điều tra lỗi production, đối chiếu bản sửa với quy tắc nghiệp vụ và kiểm tra các trường hợp biên.",
          )}
        </p>
        <p>
          {t(
            "I helped three teammates work independently in under a month. Expanded tests helped our real estate team keep its bug rate below 3% each quarter in 2025.",
            "3名が1か月以内に自立して業務を担当できるよう支援しました。不動産案件ではテストを拡充し、2025年の全四半期で不具合率3%未満の維持に貢献しました。",
            "Tôi hướng dẫn 3 đồng nghiệp tự đảm nhận công việc trong chưa đầy một tháng. Việc mở rộng kiểm thử góp phần duy trì tỷ lệ lỗi dưới 3% ở từng quý năm 2025 của dự án bất động sản.",
          )}
        </p>
        <div className="proof">
          {[0, 1].map((i) => (
            <button key={i} className="link" onClick={() => setLab(i)}>
              {labs[i].title} ↗
            </button>
          ))}
        </div>
      </div>
    </section>
  );
  const evidence = (
    <section id="skills" key="skills">
      <h2>
        {t("Skills & credentials", "スキル・資格", "Kỹ năng và chứng chỉ")}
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
                  {links.map((n) => (
                    <button
                      key={n}
                      className="link"
                      onClick={() => {
                        if (group !== 1) return open(n);
                        setLab(n);
                        requestAnimationFrame(() =>
                          document.getElementById("lab-" + n)?.focus(),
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
        <Credentials t={t} />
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
    />
  );
  const experiments = (
    <Lab key="lab" t={t} engineer={engineer} active={lab} choose={setLab} />
  );
  return (
    <>
      {!engineer && (
        <div className="wrap metrics panel">
          {stats.map(([Icon, num, label], i) => (
            <button
              key={label}
              onClick={() =>
                i === 1 ? open(0) : i === 2 ? open(1) : go("experience")
              }
            >
              <Icon />
              <b>{num}</b>
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}
      {engineer
        ? [cases, experiments, evidence, experience]
        : [experience, cases, experiments, evidence]}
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
            <a className="gold" href={cv} download>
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
