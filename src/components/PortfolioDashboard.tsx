import React, { useEffect, useState } from "react";
import {
  FaAws,
  FaBriefcase,
  FaCode,
  FaDatabase,
  FaDocker,
  FaEnvelope,
  FaExternalLinkAlt,
  FaCertificate,
  FaGithub,
  FaGraduationCap,
  FaHome,
  FaLanguage,
  FaLaptopCode,
  FaLinkedin,
  FaMapMarkerAlt,
  FaPaperPlane,
  FaPhone,
  FaServer,
  FaStar,
  FaTrophy,
  FaUser,
} from "react-icons/fa";
import { getPublicImageUrl } from "../utils/imageUtils";
import "./PortfolioDashboard.css";

type NavItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
};

type Project = {
  title: string;
  period: string;
  bullets: string[];
  tags: string[];
};

type ResumeEntry = {
  title: string;
  period: string;
  bullets?: string[];
};

type ExperienceHighlight = {
  label: string;
  value: string;
  detail: string;
  icon: React.ReactNode;
};

type CredentialGroup = {
  title: string;
  icon: React.ReactNode;
  items: {
    title: string;
    meta: string;
    detail?: string;
  }[];
};

const navItems: NavItem[] = [
  { id: "home", label: "Home", icon: <FaHome /> },
  { id: "about", label: "About", icon: <FaUser /> },
  { id: "experience", label: "Experience", icon: <FaBriefcase /> },
  { id: "projects", label: "Projects", icon: <FaLaptopCode /> },
  { id: "skills", label: "Skills", icon: <FaCode /> },
  { id: "contact", label: "Contact", icon: <FaEnvelope /> },
];

const stats = [
  { value: "3+", label: "Years Experience", icon: <FaCode /> },
  { value: "3", label: "Core Systems", icon: <FaBriefcase /> },
  { value: "0.3s", label: "SQL Query Result", icon: <FaDatabase /> },
  { value: "< 3%", label: "2025 Real Estate Bug Rate", icon: <FaTrophy /> },
];

const profileImages = [
  "/avatar.jpg",
  "/carousel_1.JPEG",
  "/carousel_2.JPEG",
  "/carousel_3.JPEG",
];

const projects: Project[] = [
  {
    title: "Employee Evaluation System",
    period: "Joined Dec 2025",
    bullets: [
      "Translated implementation plans and clarified business requirements into database migrations, backend logic, frontend screens, and test cases.",
      "Refactored a synchronous 237-page PDF export that exceeded the 30-second POST request timeout into Laravel queued batch jobs, allowing dompdf generation to continue asynchronously and notifying users through an in-app notification bell when the file was ready.",
      "Used Cursor, OpenAI Codex, and Claude Code for root cause analysis and implementation. Reviewed and tested AI-assisted changes against business requirements and regression risks before integration, contributing to a project bug rate below 1%.",
    ],
    tags: ["Laravel", "Vue.js", "Inertia"],
  },
  {
    title: "Real Estate Management Platform",
    period: "Apr 2023 - Dec 2025",
    bullets: [
      "Optimized a slow SQL query by analyzing its execution plan and refining filter conditions, reducing execution time from 30 minutes to 0.3 seconds.",
      "Corrected S3 object-listing pagination to retrieve objects beyond the first 1,000 results.",
    ],
    tags: ["CakePHP", "MySQL", "AWS S3"],
  },
  {
    title: "Electric Charger Management System",
    period: "Sep 2023 - Dec 2025",
    bullets: [
      "Analyzed the use cases and evaluated both pessimistic locking and optimistic locking.",
      "Applied locking strategies based on update conflict risk: pessimistic locking secures data before an update, while optimistic locking allows concurrent reads and validates the data version before an update.",
      "Designed UI flows to reduce invalid operations and maintain data integrity during stock-related actions.",
    ],
    tags: ["Laravel", "jQuery", "MySQL"],
  },
];

const workExperienceEntries: ResumeEntry[] = [
  {
    title: "Briswell Viet Nam Co., Ltd | Full-stack Developer",
    period: "Feb 2023 - Oct 2026",
    bullets: [
      "Clarified business requirements, prepared test cases, and verified that implemented features met the requirements.",
      "Investigated client-reported production issues, traced root causes across business workflows and implementation logic, and documented findings to support resolution.",
      "Contributed to maintaining a bug rate below 3% across all four quarters of 2025 by improving test case quality and QA coverage for the Real Estate project.",
      "Developed and maintained production business modules using Laravel, CakePHP, MySQL, Docker, and AWS, covering feature delivery and version upgrades.",
      "Onboarded three teammates on business logic, project workflows, and implementation conventions, enabling them to independently handle assigned tasks on a large-scale project in under a month.",
    ],
  },
];

const experienceStack = ["PHP", "Laravel", "CakePHP", "MySQL", "Docker", "AWS"];

const experienceHighlights: ExperienceHighlight[] = [
  {
    label: "Production Scope",
    value: "Business Modules",
    detail: "Feature delivery, version upgrades, production issue investigation, and documented root cause analysis.",
    icon: <FaServer />,
  },
  {
    label: "Software Quality",
    value: "< 3% Bug Rate",
    detail: "Real Estate project bug rate stayed below 3% in all four quarters of 2025.",
    icon: <FaTrophy />,
  },
  {
    label: "Team Context",
    value: "3 Teammates",
    detail: "Enabled independent task ownership on a large-scale project in under one month.",
    icon: <FaUser />,
  },
];

const credentialGroups: CredentialGroup[] = [
  {
    title: "Education",
    icon: <FaGraduationCap />,
    items: [
      {
        title: "Bachelor of Software Engineering",
        meta: "Ton Duc Thang University | Sep 2019 - Sep 2023",
        detail: "Major: Software Engineering. Awards: University Scholarship (2020-2021, 2021-2022, 2022-2023).",
      },
    ],
  },
  {
    title: "Certifications",
    icon: <FaCertificate />,
    items: [
      {
        title: "Web Applications for Everybody Specialization",
        meta: "University of Michigan",
      },
      {
        title: "HTML, CSS, and JavaScript for Web Developers",
        meta: "Johns Hopkins University",
      },
      {
        title: "PET B1 Certificate",
        meta: "Cambridge Assessment English",
      },
    ],
  },
  {
    title: "Languages",
    icon: <FaLanguage />,
    items: [
      {
        title: "English",
        meta: "PET B1 Certificate | Pass at Grade C | Score 142",
        detail: "Reading 141, Writing 155, Listening 123, Speaking 150.",
      },
      {
        title: "Japanese",
        meta: "JLPT N5 (Current Learning N4)",
      },
    ],
  },
];

const skillGroups = [
  {
    title: "Software Quality",
    icon: <FaTrophy />,
    items: [
      "Requirements analysis",
      "Test case preparation",
      "Functional testing",
      "Debugging",
      "Root cause analysis",
    ],
  },
  {
    title: "Databases",
    icon: <FaDatabase />,
    items: ["SQL", "MySQL", "PostgreSQL", "SQL data validation"],
  },
  {
    title: "Languages",
    icon: <FaCode />,
    items: ["PHP", "JavaScript"],
  },
  {
    title: "Backend",
    icon: <FaServer />,
    items: ["Laravel", "CakePHP"],
  },
  {
    title: "Frontend",
    icon: <FaLaptopCode />,
    items: ["Vue.js", "jQuery"],
  },
  {
    title: "AI-Assisted Development",
    icon: <FaStar />,
    items: ["Cursor", "OpenAI Codex", "Claude Code"],
  },
  {
    title: "Tools",
    icon: <FaDocker />,
    items: ["Git", "Docker", "Linux"],
  },
  {
    title: "AWS",
    icon: <FaAws />,
    items: ["S3", "Lambda", "Secrets Manager", "IAM roles"],
  },
];

const achievements = [
  "Reduced a slow query from 30 minutes to 0.3 seconds.",
  "Fixed S3 listing logic beyond the first 1,000 objects.",
  "Designed safer stock operations with locking strategies.",
  "Reviewed and corrected AI-assisted output before integration, contributing to a project bug rate below 1%.",
];

const strengths = [
  "SQL performance tuning",
  "Database transactions",
];

const PortfolioDashboard: React.FC = () => {
  const [activeSection, setActiveSection] = useState(navItems[0].id);

  useEffect(() => {
    const sections = navItems
      .map((item) => document.getElementById(item.id))
      .filter((section): section is HTMLElement => Boolean(section));

    if (!sections.length) {
      return undefined;
    }

    const pickActiveSection = () => {
      const isAtPageBottom =
        Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 1;

      if (isAtPageBottom) {
        setActiveSection(sections[sections.length - 1].id);
        return;
      }

      const activationLine = Math.min(window.innerHeight * 0.42, 260);
      const currentSection =
        sections.find((section) => {
          const rect = section.getBoundingClientRect();
          return rect.top <= activationLine && rect.bottom > activationLine;
        }) ?? sections.reduce((closest, section) => {
          const closestDistance = Math.abs(closest.getBoundingClientRect().top - activationLine);
          const sectionDistance = Math.abs(section.getBoundingClientRect().top - activationLine);

          return sectionDistance < closestDistance ? section : closest;
        }, sections[0]);

      setActiveSection(currentSection.id);
    };

    pickActiveSection();
    window.addEventListener("scroll", pickActiveSection, { passive: true });
    window.addEventListener("resize", pickActiveSection);

    return () => {
      window.removeEventListener("scroll", pickActiveSection);
      window.removeEventListener("resize", pickActiveSection);
    };
  }, []);

  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar" aria-label="Portfolio navigation">
        <a href="#home" className="dashboard-logo" aria-label="Home">
          PQ
        </a>

        <nav className="dashboard-nav">
          {navItems.map((item) => (
            <a
              href={`#${item.id}`}
              key={item.id}
              className={activeSection === item.id ? "active" : undefined}
              aria-current={activeSection === item.id ? "page" : undefined}
            >
              <span>{item.icon}</span>
              <strong>{item.label}</strong>
            </a>
          ))}
        </nav>

        <p className="sidebar-note">
          <span>Reliable</span>
          <span>systems.</span>
          <span>Accurate</span>
          <span>data.</span>
        </p>
      </aside>

      <section className="dashboard-canvas">
        <article className="dashboard-panel intro-panel" id="home">
          <p className="intro-name">Phan Quang Thai</p>
          <h1>Portfolio</h1>
          <h2>
            Software Engineer | 3+ Years in PHP/Laravel | SQL, Debugging &amp; Software Quality | Exploring AI &amp; QA/QC
          </h2>

          <div className="intro-actions">
            <a href="#projects" className="dashboard-button">
              View Work <FaExternalLinkAlt />
            </a>
            <a href="#contact" className="dashboard-button ghost">
              Contact Me <FaPaperPlane />
            </a>
          </div>

          <div className="dashboard-stats">
            {stats.map((stat) => (
              <div className="dashboard-stat" key={stat.label}>
                <span>{stat.icon}</span>
                <strong>{stat.value}</strong>
                <small>{stat.label}</small>
              </div>
            ))}
          </div>
        </article>

        <article className="dashboard-panel portrait-panel" aria-label="Profile card">
          <div className="portrait-frame">
            {profileImages.map((imagePath, index) => (
              <img
                key={imagePath}
                src={getPublicImageUrl(imagePath)}
                alt={index === 0 ? "Phan Quang Thai" : `Portfolio portrait ${index + 1}`}
                className="portrait-slide"
                loading={index === 0 ? "eager" : "lazy"}
              />
            ))}
          </div>
          <div className="signature">Thai Phan</div>
          <p>Code. Analyze. Improve.</p>
        </article>

        <div className="profile-stack">
          <article className="dashboard-panel about-panel" id="about">
            <div className="panel-heading">
              <FaUser />
              <h2>About Me</h2>
            </div>
            <p>
              I spent nearly four years as a Full-stack Developer at Briswell Vietnam, building and
              maintaining business applications with PHP, Laravel, CakePHP, Vue.js, and MySQL.
              My work included clarifying requirements, preparing test cases, investigating production
              defects, and checking data with SQL.
            </p>
            <p>
              I found that I particularly enjoy tracing defects to their root cause and verifying
              that features behave as expected. That experience led me to explore QA/QC alongside
              backend development. I’m also exploring practical uses of AI in software development.
            </p>

            <ul className="contact-facts">
              <li>
                <FaMapMarkerAlt />
                Ho Chi Minh City, Viet Nam
              </li>
              <li>
                <FaEnvelope />
                <a href="mailto:thaiphan1912@gmail.com">thaiphan1912@gmail.com</a>
              </li>
              <li>
                <FaPhone />
                <a href="tel:+84763666147">+84 763 666 147</a>
              </li>
              <li>
                <FaLinkedin />
                <a href="https://www.linkedin.com/in/pqthai1912/" target="_blank" rel="noopener noreferrer">
                  linkedin.com/in/pqthai1912
                </a>
              </li>
              <li>
                <FaGithub />
                <a href="https://github.com/pqthai1912" target="_blank" rel="noopener noreferrer">
                  github.com/pqthai1912
                </a>
              </li>
            </ul>
          </article>

          <article className="dashboard-panel credentials-panel" aria-label="Education certifications and languages">
            <div className="panel-heading">
              <FaGraduationCap />
              <h2>Credentials</h2>
            </div>

            <div className="credential-groups">
              {credentialGroups.map((group) => (
                <section className="credential-group" key={group.title}>
                  <div className="credential-group-heading">
                    {group.icon}
                    <h3>{group.title}</h3>
                  </div>
                  <div className="credential-items">
                    {group.items.map((item) => (
                      <article className="credential-item" key={`${group.title}-${item.title}`}>
                        <strong>{item.title}</strong>
                        <span>{item.meta}</span>
                        {item.detail && <p>{item.detail}</p>}
                      </article>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </article>
        </div>

        <article className="dashboard-panel experience-panel" id="experience">
          <div className="panel-heading spread">
            <span>
              <FaBriefcase />
              <h2>Experience</h2>
            </span>
            <a href="#projects">View Cases</a>
          </div>

          <div className="resume-stack">
            {workExperienceEntries.map((entry) => (
              <section className="resume-section" key={entry.title}>
                <div className="resume-entry">
                  <div className="resume-entry-header">
                    <strong>{entry.title}</strong>
                    <time>{entry.period}</time>
                  </div>

                  {entry.bullets && (
                    <ul className="resume-points">
                      {entry.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>
            ))}
          </div>

          <div className="experience-context" aria-label="Experience context">
            {experienceHighlights.map((item) => (
              <section className="experience-context-card" key={item.label}>
                <span>{item.icon}</span>
                <small>{item.label}</small>
                <strong>{item.value}</strong>
                <p>{item.detail}</p>
              </section>
            ))}
          </div>

          <div className="experience-stack-strip" aria-label="Technology stack">
            <span>Stack</span>
            <div>
              {experienceStack.map((item) => (
                <strong key={item}>{item}</strong>
              ))}
            </div>
          </div>
        </article>

        <article className="dashboard-panel projects-panel" id="projects">
          <div className="panel-heading spread">
            <span>
              <FaBriefcase />
              <h2>Featured Projects</h2>
            </span>
            <a href="#experience">Experience</a>
          </div>

          <div className="project-grid">
            {projects.map((project) => (
              <section className="dashboard-project" key={project.title}>
                <div className="project-placeholder" aria-hidden="true">
                  <span>{project.title}</span>
                </div>
                <div className="project-body">
                  <time>{project.period}</time>
                  <h3>{project.title}</h3>
                  <ul className="project-points">
                    {project.bullets.map((bullet) => (
                      <li key={bullet}>{bullet}</li>
                    ))}
                  </ul>
                  <div className="mini-tags">
                    {project.tags.map((tag) => (
                      <span key={tag}>{tag}</span>
                    ))}
                  </div>
                </div>
              </section>
            ))}
          </div>
        </article>

        <article className="dashboard-panel skills-panel" id="skills">
          <div className="panel-heading">
            <FaCode />
            <h2>Skills & Expertise</h2>
          </div>

          <div className="skill-matrix">
            {skillGroups.map((group) => (
              <section className="skill-block" key={group.title}>
                <div>
                  {group.icon}
                  <h3>{group.title}</h3>
                </div>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="strength-list" aria-label="Professional strengths">
            {strengths.map((strength) => (
              <span key={strength}>{strength}</span>
            ))}
          </div>
        </article>

        <article className="dashboard-panel achievement-panel">
          <div className="panel-heading">
            <FaTrophy />
            <h2>Achievements</h2>
          </div>

          <ul>
            {achievements.map((achievement) => (
              <li key={achievement}>
                <FaStar />
                <span>{achievement}</span>
              </li>
            ))}
          </ul>
        </article>

        <article className="dashboard-panel connect-panel" id="contact">
          <div className="panel-heading">
            <FaPaperPlane />
            <h2>Let's Connect</h2>
          </div>
          <p>
            Open to PHP/Laravel and software testing opportunities where I can apply my experience
            with business applications, SQL, and production debugging.
          </p>

          <a href="mailto:thaiphan1912@gmail.com" className="dashboard-button wide">
            Get In Touch <FaPaperPlane />
          </a>

          <div className="social-list">
            <a href="https://www.linkedin.com/in/pqthai1912/" target="_blank" rel="noopener noreferrer">
              <FaLinkedin />
              LinkedIn
            </a>
            <a href="https://github.com/pqthai1912" target="_blank" rel="noopener noreferrer">
              <FaGithub />
              GitHub
            </a>
          </div>
        </article>

        <footer className="dashboard-footer">
          <span>© {new Date().getFullYear()} Phan Quang Thai. All rights reserved.</span>
          <span>Built with focus. Designed for clarity.</span>
        </footer>
      </section>
    </main>
  );
};

export default PortfolioDashboard;
