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
  labIds,
  translate,
  profile,
  languages,
  language,
  commands,
  email,
  cv,
  cvFilename,
  type Language,
} from "./profile";

import PortfolioSections from "./PortfolioSections";
import "./PortfolioDashboard.css";
import "./E5.css";
import "./E52.css";
import "./E53.css";
import "./E54.css";
import "./E55.css";
import "./E56.css";

const params = new URLSearchParams(location.search);
const portrait = "a";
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
    return i >= 0
      ? i
      : engineer && !params.has("project") && location.hash !== "#lab"
        ? 0
        : null;
  });
  const [routeKey, setRouteKey] = useState(0);
  const [lab, setLab] = useState<number | null>(() => {
    const n = labIds.indexOf(params.get("project") || "");
    return n < 0 ? null : n;
  });
  function initialTarget(q: URLSearchParams) {
    const id = location.hash.slice(1);
    const code = caseIds.indexOf(q.get("case") ?? "");
    const project = labIds.indexOf(q.get("project") ?? "");
    const technical =
      (q.get("view") ?? localStorage.getItem("view")) === "engineer";
    return (
      history.state?.fromCard ||
      (project >= 0 && (!id || id === "lab")
        ? "lab-" + project
        : id === "projects" && !technical && code < 0
          ? "lab"
          : id || (code >= 0 ? "simulation" : "home"))
    );
  }
  const destination = useRef(initialTarget(params));
  useEffect(() => {
    const target = destination.current;
    if (!target) return;
    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };
    const events = ["pointerdown", "wheel", "keydown", "touchstart"];
    events.forEach((x) =>
      window.addEventListener(x, cancel, { passive: true }),
    );
    const frame = requestAnimationFrame(async () => {
      await document.fonts.ready;
      // Firefox may focus the URL fragment after React mounts. Let the
      // browser finish its initial navigation before targeting a nested card.
      if (document.readyState !== "complete") {
        await new Promise<void>((resolve) =>
          window.addEventListener("load", () => resolve(), { once: true }),
        );
      }
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
      if (cancelled) return;
      destination.current = "";
      if (target === "home" && !history.state?.fromCard) {
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }
      for (const id of history.state?.panels ?? []) {
        const panel = document.getElementById(id);
        if (panel instanceof HTMLDetailsElement) panel.open = true;
      }
      const el = document.getElementById(target);
      if (el) {
        if (el instanceof HTMLDetailsElement) el.open = true;
        if (!el.matches("button,a,input,select")) el.tabIndex = -1;
        el.focus({ preventScroll: true });
        const landing =
          target === "simulation" &&
          !new URLSearchParams(location.search).has("pane") &&
          window.innerHeight < 720
            ? document.getElementById("run56")
            : null;
        (landing ?? el.closest("#lab") ?? el).scrollIntoView({
          behavior: "instant",
          block: "start",
        });
      }
      if (history.state?.fromCard) {
        window.scrollTo({ top: history.state.scroll, behavior: "instant" });
        document
          .getElementById(history.state.fromCard)
          ?.focus({ preventScroll: true });
      }
    });
    return () => {
      cancel();
      cancelAnimationFrame(frame);
      events.forEach((x) => window.removeEventListener(x, cancel));
    };
  }, [routeKey]);
  useEffect(() => {
    const restore = () => {
      setMenu(false);
      const q = new URLSearchParams(location.search);
      setRouteKey((k) => k + 1);
      const code = caseIds.indexOf(q.get("case") ?? "");
      const project = labIds.indexOf(q.get("project") ?? "");
      const technical =
        (q.get("view") ?? localStorage.getItem("view")) === "engineer";
      setEngineer(technical);
      setLang(
        language(q.get("lang")) ??
          language(localStorage.getItem("language")) ??
          "en",
      );
      setSelected(
        code >= 0
          ? code
          : technical && project < 0 && location.hash !== "#lab"
            ? 0
            : null,
      );
      setLab(project >= 0 ? project : null);
      destination.current = initialTarget(q);
    };
    const init = new URL(location.href);
    if (!init.searchParams.has("view")) {
      init.searchParams.set(
        "view",
        localStorage.getItem("view") === "engineer" ? "engineer" : "recruiter",
      );
      history.replaceState(null, "", init);
    }
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const stopMedia = () =>
      document
        .querySelectorAll<HTMLMediaElement>(
          "#lab audio, #lab video, .proof55 video",
        )
        .forEach((media) => media.pause());
    window.addEventListener("portfolio-navigate", stopMedia);
    window.addEventListener("pagehide", stopMedia);
    window.addEventListener("popstate", restore);
    return () => {
      history.scrollRestoration = previous;
      window.removeEventListener("portfolio-navigate", stopMedia);
      window.removeEventListener("pagehide", stopMedia);
      window.removeEventListener("popstate", restore);
    };
  }, []);
  function remember() {
    const el = document.activeElement;
    if (!(el instanceof HTMLElement) || !el.id || !el.closest("main")) return;
    history.replaceState(
      {
        ...history.state,
        fromCard: el.id,
        scroll: scrollY,
        panels: Array.from(
          document.querySelectorAll<HTMLDetailsElement>(
            "main details[open][id]",
          ),
          (d) => d.id,
        ),
        group: el.dataset.group,
        skill: el.dataset.skill,
      },
      "",
    );
  }
  function navigate(id: string, project?: number, practice?: number) {
    window.dispatchEvent(new Event("portfolio-navigate"));
    const url = new URL(location.href);
    const opening = project !== undefined && project >= 0;
    if (opening || id === "schema55") remember();
    if (opening && !engineer) {
      url.searchParams.set("view", "engineer");
      setEngineer(true);
    }
    if (id === "lab") setSelected(null);
    if (id === "lab" && engineer && project === undefined && lab === null)
      project = 0;
    if (id === "lab" && lab !== null && project === undefined) project = lab;
    const same =
      project !== undefined &&
      project === lab &&
      url.searchParams.get("project") === labIds[project];
    if (!same)
      for (const key of [...url.searchParams.keys()])
        if (!["lang", "view"].includes(key)) url.searchParams.delete(key);
    if (project !== undefined && project >= 0)
      url.searchParams.set("project", labIds[project]);
    url.hash = id;
    if (id === "schema55") {
      destination.current = "schema55";
      url.hash = "experience";
      url.searchParams.set("schema", "2");
      setRouteKey((k) => k + 1);
    }
    if (practice !== undefined) {
      url.searchParams.set("tab", "tests");
      if (practice) url.searchParams.set("practice", String(practice));
      else url.searchParams.delete("practice");
      destination.current = "lab-" + project;
      setRouteKey((k) => k + 1);
    }
    if (location.href !== url.href) history.pushState(null, "", url);
    setMenu(false);
    if (project !== undefined) setLab(project >= 0 ? project : null);
    requestAnimationFrame(() => {
      const el = document.getElementById(opening ? "lab-" + project : id);
      if (el) {
        if (el instanceof HTMLDetailsElement) el.open = true;
        if (!el.matches("button,a,input,select")) el.tabIndex = -1;
        el.focus({ preventScroll: true });
        (el.closest("#lab") ?? el).scrollIntoView();
      }
    });
  }
  useEffect(() => {
    if (!menu) return;
    const nav = document.getElementById("nav")!;
    nav.querySelector("a")?.focus();
    const trap = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const links = Array.from(nav.querySelectorAll("a"));
      const first = links[0],
        last = links[links.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
      if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    const closeWide = () => {
      if (innerWidth > 900) setMenu(false);
    };
    document.addEventListener("keydown", trap);
    window.addEventListener("resize", closeWide);
    return () => {
      document.removeEventListener("keydown", trap);
      window.removeEventListener("resize", closeWide);
    };
  }, [menu]);
  function chooseView(next: boolean) {
    const url = new URL(location.href);
    const view = next ? "engineer" : "recruiter";
    url.searchParams.set("view", view);
    url.searchParams.delete("case");
    for (const key of [...url.searchParams.keys()])
      if (!["case", "lang", "view"].includes(key)) url.searchParams.delete(key);
    window.dispatchEvent(new Event("portfolio-navigate"));
    setLab(null);
    url.hash = "";
    history.pushState(null, "", url);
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
  const download = t(
    "Download English CV",
    "英文CVをダウンロード",
    "Tải CV tiếng Anh",
  );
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
    "3+ years building enterprise applications with Laravel, CakePHP and Vue.js. Experienced in API integration, SQL optimization and automated testing.",
    "PHPを中心とした業務システム開発を3年以上経験。Laravel・CakePHP・Vue.jsを使用し、API連携、DB最適化、自動テストを担当。",
    "Hơn 3 năm xây dựng ứng dụng doanh nghiệp với Laravel, CakePHP và Vue.js, tích hợp API, tối ưu cơ sở dữ liệu và kiểm thử tự động.",
  );
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = "Phan Quang Thai | " + role;
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute("content", document.title);
    document
      .querySelector('meta[property="og:locale"]')
      ?.setAttribute(
        "content",
        { en: "en_US", ja: "ja_JP", vi: "vi_VN" }[lang],
      );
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
  }, [engineer, routeKey]);
  useEffect(() => {
    const box = historyBox.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [lines]);
  function changeLang(next: Language) {
    const url = new URL(location.href);
    url.searchParams.set("lang", next);
    history.replaceState(history.state, "", url);
    setLang(next);
  }
  function showProject(i: number | null, proof?: number) {
    window.dispatchEvent(new Event("portfolio-navigate"));
    const url = new URL(location.href);
    if (i !== null) remember();
    if (i !== null && !engineer) {
      url.searchParams.set("view", "engineer");
      setEngineer(true);
    }
    if (i === null) url.searchParams.delete("case");
    else url.searchParams.set("case", caseIds[i]);
    for (const key of [...url.searchParams.keys()])
      if (!["case", "lang", "view"].includes(key)) url.searchParams.delete(key);
    if (proof !== undefined) {
      url.searchParams.set("proof", String(proof));
      url.searchParams.set("pane", "evidence");
    }
    if (i === 0) url.searchParams.set("query", "latest");
    url.hash =
      i === null
        ? "projects"
        : proof !== undefined
          ? "evidence55"
          : "simulation";
    history.pushState({ returnTo: history.state?.fromCard }, "", url);
    if (i === null) {
      setSelected(null);
      return;
    }
    if (selected === i) {
      destination.current = proof !== undefined ? "evidence55" : "simulation";
      setRouteKey((k) => k + 1);
    }
    setLab(null);
    setSelected(i);
    requestAnimationFrame(() => {
      const target = document.getElementById(
        proof !== undefined ? "evidence55" : "simulation",
      );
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
      skills:
        "PHP · Laravel · CakePHP · MySQL · PostgreSQL · REST APIs · PHPUnit · Vue.js · AWS · Docker",
      experience: "Briswell Viet Nam · 02/2023 – 10/2026",
      projects: projects.map((p) => p.title).join("\n"),
      lab: labs.map((l) => l.title).join("\n"),
      achievements: projects.map((p) => p.name + " · " + p.result).join("\n"),
      contact: email + " · +84 763 666 147",
      help: commands.join("  ·  "),
    };
    let response = answers[command];
    if (command === "download cv") {
      document.querySelector<HTMLAnchorElement>("a[download]")?.click();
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
      download={cvFilename}
    >
      <FiDownload />
      {download}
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
      <header
        onClick={(e) => {
          const link = (e.target as Element).closest<HTMLAnchorElement>(
            "a[href^='#']",
          );
          if (link && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
            e.preventDefault();
            navigate(link.hash.slice(1));
          }
        }}
      >
        <div className="wrap toolbar">
          <a
            className="logo"
            href="#home"
            aria-label="PT · Phan Quang Thai"
            onClick={() => setMenu(false)}
          >
            PT
          </a>
          {menu && (
            <div
              className="shade"
              onClick={() => {
                setMenu(false);
                menuToggle.current?.focus();
              }}
            />
          )}
          <nav
            id="nav"
            aria-label={t("Main navigation", "メニュー", "Điều hướng")}
            className={"dashboard-nav " + (menu ? "open" : "")}
          >
            {(engineer
              ? ["home", "projects", "lab", "skills", "experience", "contact"]
              : ["home", "experience", "skills", "lab", "contact"]
            ).map((id) => (
              <a
                key={id}
                className={current === id ? "active" : ""}
                href={"#" + id}
                onClick={() => setMenu(false)}
                aria-current={current === id ? "location" : undefined}
              >
                {id === "lab" && !engineer
                  ? t("Projects", "制作物", "Dự án")
                  : id === "projects"
                    ? t("Cases", "事例", "Bài toán")
                    : nav[id as keyof typeof nav]}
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
              aria-label={t("Language", "言語", "Ngôn ngữ")}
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
      <main
        onClickCapture={(event) => {
          // WebKit does not focus a button on pointer activation.
          const button = (event.target as Element).closest<HTMLButtonElement>(
            "button[id]",
          );
          if (button && !button.disabled) button.focus({ preventScroll: true });
        }}
        inert={menu}
        onClick={() => setMenu(false)}
      >
        <article id="home" className={engineer ? "technical" : ""}>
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
                    title={
                      i
                        ? t(
                            "Interactive cases, demos & source code",
                            "技術事例・デモ・ソースコード",
                            "Mô phỏng, demo và mã nguồn",
                          )
                        : t(
                            "Experience, achievements & qualifications",
                            "職歴・実績・資格",
                            "Kinh nghiệm, thành tích và bằng cấp",
                          )
                    }
                    onClick={() => chooseView(!!i)}
                  >
                    {label}
                  </button>
                ))}
              </div>
              <div className="available">
                {t(
                  "Open to new opportunities",
                  "新しい仕事のご相談を歓迎します",
                  "Sẵn sàng đón cơ hội mới",
                )}
              </div>
              <h1>Phan Quang Thai</h1>
              <h2>{role.replace("Full-stack", "Full‑stack")}</h2>
              <p>
                {engineer ? (
                  t(
                    "I integrate APIs, build CSV imports, optimize SQL and test business rules with PHPUnit.",
                    "外部API連携、CSV取り込み、SQLの高速化に取り組み、PHPUnitで業務ルールを検証しています。",
                    "Tôi tích hợp API, xây dựng chức năng nhập CSV, tối ưu SQL và kiểm thử nghiệp vụ bằng PHPUnit.",
                  )
                ) : (
                  <>
                    <span className="long55">{intro}</span>
                    <span className="short55">
                      {t(
                        "3+ years building web applications with Laravel, CakePHP and Vue.js.",
                        "Laravel・CakePHP・Vue.jsでのWeb開発経験3年以上。",
                        "Hơn 3 năm xây dựng ứng dụng web với Laravel, CakePHP và Vue.js.",
                      )}
                    </span>
                  </>
                )}
              </p>
              <div className="actions">
                {engineer ? (
                  <>
                    <a
                      href="#projects"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate("projects");
                      }}
                      className="gold"
                    >
                      {t("Explore cases", "事例を見る", "Xem dự án")}{" "}
                      <FiArrowRight />
                    </a>
                    <a
                      className="outline"
                      href="#lab"
                      onClick={(e) => {
                        e.preventDefault();
                        navigate("lab");
                      }}
                    >
                      {t("Open Lab", "個人開発を見る", "Mở Lab")}
                    </a>
                  </>
                ) : (
                  <>
                    {cvLink}
                    {emailLink}
                  </>
                )}
              </div>
              <span className="location">
                <FiMapPin />{" "}
                {t(
                  "Ho Chi Minh City, Vietnam",
                  "ベトナム・ホーチミン市",
                  "TP. Hồ Chí Minh, Việt Nam",
                )}
              </span>
              {!engineer && (
                <span className="location language-proof">
                  <span>{t("Japanese", "日本語", "Tiếng Nhật")} · JLPT N4</span>
                  <span>{t("English", "英語", "Tiếng Anh")} · B1</span>
                </span>
              )}
            </div>
          </div>
        </article>
        <PortfolioSections
          key={routeKey}
          lab={lab}
          setLab={(n, p) => navigate("lab", n, p)}
          go={navigate}
          t={t}
          open={showProject}
          selected={selected}
          engineer={engineer}
          download={download}
        />
        {!engineer &&
          !["home", "contact", "lab", "projects"].includes(current) && (
            <div className="dock actions">
              <a className="gold" href={cv} download={cvFilename}>
                <FiDownload />
                {download}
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
