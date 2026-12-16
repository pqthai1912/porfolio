import { FaGraduationCap, FaLanguage } from "react-icons/fa";
import type { Translate } from "./profile";
export function Credentials({ t }: { t: Translate }) {
  return (
    <section className="education">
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
        <h2>{t("Languages", "語学力", "Ngoại ngữ")}</h2>
        <div className="degree">
          <FaLanguage />
          <div>
            {t(
              "Japanese · JLPT N4, studying toward N3",
              "日本語 · JLPT N4、N3に向けて勉強中",
              "Tiếng Nhật · JLPT N4, đang học N3",
            )}
            <br />
            {t("English · B1", "英語 · B1", "Tiếng Anh · B1")}
          </div>
        </div>
      </div>
      <div>
        <h2>{t("Certifications", "資格", "Chứng chỉ")}</h2>
        {[
          [
            "Web Applications for Everybody Specialization",
            "University of Michigan",
          ],
          [
            "HTML, CSS, and JavaScript for Web Developers",
            "Johns Hopkins University",
          ],
          ["PET B1 · 142", "Cambridge Assessment English"],
        ].map(([name, school]) => (
          <div className="cert" key={name}>
            <b>{name}</b>
            <small>{school}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
