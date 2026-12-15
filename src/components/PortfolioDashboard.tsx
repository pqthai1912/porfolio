import { useEffect, useRef, useState } from "react";
import {
  FiMail,
  FiArrowRight,
  FiDownload,
  FiMenu,
  FiMoon,
  FiSun,
  FiTerminal,
  FiMapPin,
  FiX,
} from "react-icons/fi";
import {
  caseIds,
  translate,
  profile,
  languages,
  language,
  commands,
  email,
  cv,
  type Language,
} from "./profile";

import PortfolioSections from "./PortfolioSections";
import "./PortfolioDashboard.css";
import "./E5.css";

const params = new URLSearchParams(location.search);
const portrait =
  ["a", "b", "c"].find((p) => p === params.get("portrait")) ?? "a";
const art = import.meta.env.BASE_URL + "e4/";
export default function PortfolioDashboard() {
  const [lang, setLang] = useState<Language>(
    () =>
      language(params.get("lang")) ??
      language(localStorage.getItem("language")) ??
      "en",
  );
  const [light, setLight] = useState(
    () => localStorage.getItem("theme") === "light",
  );
  const [menu, setMenu] = useState(false);
  const [current, setCurrent] = useState("home");
  const [engineer, setEngineer] = useState(
    () => (params.get("view") ?? localStorage.getItem("view")) === "engineer",
  );
  const [selected, setSelected] = useState<number | null>(() => {
    const i = caseIds.indexOf(params.get("case") ?? "");
    return i >= 0 ? i : engineer ? 0 : null;
  });
  useEffect(() => {
    if (params.has("case"))
      requestAnimationFrame(() =>
        document.getElementById("simulation")?.scrollIntoView(),
      );
  }, []);
  function chooseView(next: boolean) {
    const url = new URL(location.href);
    const view = next ? "engineer" : "recruiter";
    url.searchParams.set("view", view);
    url.searchParams.delete("case");
    url.hash = "";
    history.replaceState(null, "", url);
    localStorage.setItem("view", view);
    setEngineer(next);
    setSelected(next ? 0 : null);
    window.scrollTo(0, 0);
  }
  const terminal = useRef<HTMLDialogElement>(null);
  const historyBox = useRef<HTMLDivElement>(null);
  const menuToggle = useRef<HTMLButtonElement>(null);
  const t = translate(lang);
  const { nav, projects, labs } = profile(t);
  const download = t("Download CV", "履歴書をダウンロード", "Tải CV");
  const role = t(
    "PHP Full-stack Developer",
    "PHPフルスタックエンジニア",
    "Lập trình viên PHP Full-stack",
  );
  const [lines, setLines] = useState<string[]>([
    "$ whoami",
    "Phan Quang Thai · " + role,
  ]);
  const intro = t(
    "3+ years building web applications with Laravel, CakePHP and Vue.js.",
    "Laravel、CakePHP、Vue.jsでのWebアプリ開発経験は3年以上です。",
    "Hơn 3 năm phát triển ứng dụng web với Laravel, CakePHP và Vue.js.",
  );
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = "Phan Quang Thai | " + role;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute("content", intro);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute("content", intro);
    localStorage.setItem("language", lang);
  }, [lang, role, intro]);
  useEffect(() => {
    document.documentElement.dataset.theme = light ? "light" : "dark";
    localStorage.setItem("theme", light ? "light" : "dark");
  }, [light]);
  useEffect(() => {
    const blocks = document.querySelectorAll<HTMLElement>(
      "main [id]:is(section,footer,article#home)",
    );
    const onScroll = () => {
      let active = "home";
      for (const el of blocks)
        if (el.getBoundingClientRect().top <= 120) active = el.id;
      if (
        window.scrollY + innerHeight >=
        document.documentElement.scrollHeight - 2
      )
        active = "contact";
      setCurrent(active);
    };
    const onKey = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !terminal.current?.open &&
        menuToggle.current?.getAttribute("aria-expanded") === "true"
      ) {
        setMenu(false);
        menuToggle.current.focus();
      }
    };
    const observer = new ResizeObserver(onScroll);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    document.addEventListener("keydown", onKey);
    onScroll();
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      document.removeEventListener("keydown", onKey);
    };
  }, []);
  useEffect(() => {
    const box = historyBox.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [lines]);
  function changeLang(next: Language) {
    const url = new URL(location.href);
    url.searchParams.set("lang", next);
    history.replaceState(null, "", url);
    setLang(next);
  }
  function showProject(i: number | null) {
    const url = new URL(location.href);
    if (i === null) url.searchParams.delete("case");
    else url.searchParams.set("case", caseIds[i]);
    url.hash = i === null ? "projects" : "simulation";
    history.replaceState(null, "", url);
    if (i === null) {
      setSelected(null);
      return;
    }
    setSelected(i);
    requestAnimationFrame(() => {
      const target = document.getElementById("simulation");
      target?.focus({ preventScroll: true });
      target?.scrollIntoView({ block: "start" });
    });
  }
  function run(input: string) {
    const command = input.trim().toLowerCase();
    if (!command) return;
    if (command === "clear") {
      setLines([]);
      return;
    }
    const answers: Record<string, string> = {
      whoami: "Phan Quang Thai · " + role,
      skills: "PHP · Laravel · CakePHP · MySQL · Vue.js · AWS · Docker",
      experience: "Briswell Viet Nam · 02/2023 – 10/2026",
      projects: projects.map((p) => p.title).join("\n"),
      lab: labs.map((l) => l.title).join("\n"),
      achievements: projects.map((p) => p.name + " · " + p.result).join("\n"),
      contact: email + " · +84 763 666 147",
      help: commands.join("  ·  "),
    };
    let response = answers[command];
    if (command === "download cv") {
      document.getElementById("download")?.click();
      response = download;
    }
    if (command === "theme light" || command === "theme dark") {
      setLight(command === "theme light");
      response = command.slice(6);
    }
    const next = command.startsWith("lang ")
      ? language(command.slice(5))
      : undefined;
    if (next) {
      changeLang(next);
      response = next.toUpperCase();
    }
    setLines((old) => [
      ...old.slice(-38),
      "$ " + command,
      typeof response === "string"
        ? response
        : t(
            "Unknown command. Try help.",
            "help を入力してください。",
            "Lệnh chưa có. Gõ help.",
          ),
    ]);
  }
  const themeLabel = light
    ? t("Dark mode", "ダークモード", "Nền tối")
    : t("Light mode", "ライトモード", "Nền sáng");
  const mail = t("Email me", "メール", "Gửi email");
  const cvLink = (
    <a
      id="download"
      className={engineer ? "outline" : "gold"}
      href={cv}
      download
    >
      <FiDownload />
      {t("Download CV", "履歴書", "Tải CV")}
    </a>
  );
  const emailLink = (
    <a className="outline" href={"mailto:" + email}>
      <FiMail />
      {mail}
    </a>
  );
  return (
    <>
      <header>
        <div className="wrap toolbar">
          <a
            className="logo"
            href="#home"
            aria-label="PQ · Phan Quang Thai"
            onClick={() => setMenu(false)}
          >
            PQ
          </a>
          <nav
            id="nav"
            aria-label={t("Main navigation", "メニュー", "Điều hướng")}
            className={"dashboard-nav " + (menu ? "open" : "")}
          >
            {(engineer
              ? ["home", "projects", "lab", "skills", "experience", "contact"]
              : ["home", "experience", "projects", "lab", "skills", "contact"]
            ).map((id) => (
              <a
                key={id}
                className={current === id ? "active" : ""}
                href={"#" + id}
                onClick={() => setMenu(false)}
                aria-current={current === id ? "location" : undefined}
              >
                {nav[id as keyof typeof nav]}
              </a>
            ))}
          </nav>
          <div className="utilities">
            <button
              aria-label={themeLabel}
              title={themeLabel}
              onClick={() => setLight(!light)}
            >
              {light ? <FiMoon /> : <FiSun />}
            </button>
            <button
              aria-label="Terminal"
              onClick={() => {
                setMenu(false);
                terminal.current?.showModal();
              }}
            >
              <FiTerminal />
            </button>
            <div className="languages">
              {languages.map((code) => (
                <button
                  key={code}
                  aria-pressed={lang === code}
                  onClick={() => changeLang(code)}
                >
                  {code === "ja" ? "JP" : code.toUpperCase()}
                </button>
              ))}
            </div>
            <select
              aria-label="Language"
              value={lang}
              onChange={(e) => changeLang(e.target.value as Language)}
            >
              {languages.map((code) => (
                <option key={code} value={code}>
                  {code === "ja" ? "JP" : code.toUpperCase()}
                </option>
              ))}
            </select>
            <button
              className="hamburger"
              ref={menuToggle}
              aria-label="Menu"
              aria-expanded={menu}
              aria-controls="nav"
              onClick={() => setMenu(!menu)}
            >
              {menu ? <FiX /> : <FiMenu />}
            </button>
          </div>
        </div>
      </header>
      <main onClick={() => setMenu(false)}>
        <article id="home">
          <div className="wrap hero">
            <img
              className="portrait"
              src={art + portrait + ".webp"}
              srcSet={
                art +
                portrait +
                "-sm.webp 500w, " +
                art +
                portrait +
                ".webp 820w"
              }
              sizes="(max-width: 720px) 84vw, 520px"
              fetchPriority="high"
              alt="Phan Quang Thai"
            />
            <div className="intro">
              <div className="switch audience">
                {[
                  t("Recruiter View", "採用担当者向け", "Tuyển dụng"),
                  t("Engineer View", "技術者向け", "Kỹ thuật"),
                ].map((label, i) => (
                  <button
                    key={i}
                    aria-pressed={engineer === !!i}
                    onClick={() => chooseView(!!i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <h1>Phan Quang Thai</h1>
              <h2>{role.replace("Full-stack", "Full‑stack")}</h2>
              <p>
                {engineer ? "Laravel · CakePHP · Vue.js · MySQL · AWS" : intro}
              </p>
              <div className="actions">
                {engineer ? (
                  <>
                    <a href="#projects" className="gold">
                      {t("Explore cases", "事例を見る", "Xem dự án")}{" "}
                      <FiArrowRight />
                    </a>
                    {cvLink}
                  </>
                ) : (
                  <>
                    {cvLink}
                    {emailLink}
                  </>
                )}
              </div>
              <span className="location">
                <FiMapPin /> Ho Chi Minh City, Vietnam
              </span>
              {!engineer && (
                <span className="location language-proof">
                  <span>{t("Japanese", "日本語", "Tiếng Nhật")} · JLPT N4</span>
                  <span>{t("English", "英語", "Tiếng Anh")} · B1 PET</span>
                </span>
              )}
            </div>
          </div>
        </article>
        <PortfolioSections
          t={t}
          open={showProject}
          selected={selected}
          engineer={engineer}
          download={download}
        />
        {!engineer && current !== "home" && current !== "contact" && (
          <div className="dock actions">
            <a className="gold" href={cv} download>
              <FiDownload />
              {t("Download CV", "履歴書", "Tải CV")}
            </a>
            {emailLink}
          </div>
        )}
      </main>
      <dialog
        ref={terminal}
        aria-labelledby="terminal-title"
        onClick={(e) => {
          if (e.target === terminal.current) terminal.current.close();
        }}
      >
        <div>
          <div className="section-bar">
            <strong id="terminal-title">
              <FiTerminal /> Developer terminal
            </strong>
            <button
              aria-label={t("Close", "閉じる", "Đóng")}
              onClick={() => terminal.current?.close()}
            >
              <FiX />
            </button>
          </div>
          <div className="history" ref={historyBox} role="log">
            {lines.map((line, i) => (
              <div key={i}>{line}</div>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const field = e.currentTarget.elements.namedItem(
                "command",
              ) as HTMLInputElement;
              run(field.value);
              field.value = "";
            }}
          >
            ${" "}
            <input
              name="command"
              aria-label="Command"
              autoComplete="off"
              autoCapitalize="off"
              spellCheck="false"
              autoFocus
              placeholder="help"
            />
            <button type="submit" aria-label="Enter">
              ↵
            </button>
          </form>
          <div className="tags">
            {[
              "help",
              "skills",
              "projects",
              "contact",
              "download cv",
              "clear",
            ].map((cmd) => (
              <button onClick={() => run(cmd)} key={cmd}>
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
