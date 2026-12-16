import { FaGraduationCap } from "react-icons/fa";
import type { Translate } from "./profile";
export function Credentials({ t }: { t: Translate }) {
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
