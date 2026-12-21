import { useRef, useState } from "react";
import { FaGraduationCap } from "react-icons/fa";
import type { Translate } from "./profile";
export function Credentials({ t }: { t: Translate }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [choice, set] = useState(0);
  const courses = [
    ["Web Applications for Everybody Specialization", "University of Michigan"],
    [
      "HTML, CSS, and JavaScript for Web Developers",
      "Johns Hopkins University",
    ],
  ];
  return (
    <section className="education" id="credentials">
      <div>
        <h2>{t("Education", "学歴", "Học vấn")}</h2>
        <div className="degree">
          <FaGraduationCap />
          <div>
            <b>Ton Duc Thang University</b>
            <p>
              {t(
                "Bachelor of Software Engineering",
                "ソフトウェア工学学士",
                "Cử nhân Kỹ thuật phần mềm",
              )}
            </p>
            <small>2019 – 2023</small>
            <p>
              {t(
                "University scholarships · 2020–2023",
                "大学奨学金 · 2020–2023",
                "Học bổng đại học · 2020–2023",
              )}
            </p>
          </div>
        </div>
      </div>
      <div>
        <h2>{t("Certifications", "資格", "Chứng chỉ")}</h2>
        {courses.map(([name, school], i) => (
          <button
            className="cert"
            key={name}
            onClick={() => {
              set(i);
              ref.current?.showModal();
            }}
          >
            <b>{name}</b>
            <small>{school} ↗</small>
          </button>
        ))}
        <dialog className="certificate54" ref={ref} aria-labelledby="course54">
          <form method="dialog">
            <button className="link">{t("Close", "閉じる", "Đóng")} ×</button>
          </form>
          <h3 id="course54">{courses[choice][0]}</h3>
          <p>{courses[choice][1]}</p>
          <a
            className="gold"
            target="_blank"
            rel="noopener noreferrer"
            href={
              import.meta.env.BASE_URL + "Certificate_" + (choice + 1) + ".pdf"
            }
          >
            {t("Open certificate", "証明書を開く", "Xem chứng chỉ")} PDF ↗
          </a>
        </dialog>
      </div>
    </section>
  );
}
