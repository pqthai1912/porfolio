import React, { useEffect } from "react";
import AnimatedSection from "./AnimatedSection";
import "./Projects.css";
import { motion, useAnimation } from "framer-motion";
import { useInView } from "react-intersection-observer";

type Project = {
  title: string;
  period: string;
  description: string;
  technologies: string;
  highlights: string[];
  link?: string;
};

const projects: Project[] = [
  {
    title: "Employee Evaluation System",
    period: "Dec 2025 - Present",
    description:
      "Built an employee evaluation system by translating implementation plans and clarifying business requirements into database migrations, backend logic, frontend screens, and test cases.",
    technologies: "PHP, Laravel, Inertia.js, Vue.js, MySQL, dompdf",
    highlights: [
      "Refactored a synchronous 237-page PDF export that exceeded the 30-second POST request timeout into Laravel queued batch jobs, allowing dompdf generation to continue asynchronously and notifying users through an in-app notification bell when the file was ready.",
      "Used Cursor, OpenAI Codex, and Claude Code to support root cause analysis and implementation, manually reviewing and correcting AI-assisted output before integration and contributing to a project bug rate below 1%.",
      "Manually reviewed and tested AI-assisted changes against business requirements, existing architecture, performance considerations, and regression risks before integration.",
    ],
  },
  {
    title: "Real Estate Management Platform",
    period: "Apr 2023 - Dec 2025",
    description:
      "Improved the performance and S3 object retrieval behavior of a production real estate management platform.",
    technologies: "PHP, CakePHP, jQuery, MySQL, Docker, Amazon S3",
    highlights: [
      "Optimized a slow SQL query by analyzing its execution plan and refining filter conditions, reducing execution time from 30 minutes to 0.3 seconds.",
      "Corrected S3 object-listing pagination to retrieve objects beyond the first 1,000 results.",
    ],
  },
  {
    title: "Electric Charger Management System",
    period: "Sep 2023 - Dec 2025",
    description:
      "Developed and improved stock-related workflows for an electric charger management system, with emphasis on concurrency control and data integrity.",
    technologies: "PHP, Laravel, jQuery, MySQL, Amazon S3",
    highlights: [
      "Analyzed use cases and evaluated both pessimistic locking and optimistic locking strategies.",
      "Applied locking strategies based on update conflict risk: pessimistic locking secures data before an update, while optimistic locking allows concurrent reads and validates the data version before an update.",
      "Designed UI flows to reduce invalid operations and maintain data integrity during stock-related actions.",
    ],
  },
];

const Projects: React.FC = () => {
  const controls = useAnimation();
  const [ref, inView] = useInView({
    threshold: 0.2,
    triggerOnce: false,
  });

  useEffect(() => {
    if (inView) {
      controls.start("visible");
    }
  }, [controls, inView]);

  const titleVariants = {
    hidden: { opacity: 0, y: -20 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.5 } 
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: (i: number) => ({ 
      opacity: 1, 
      x: 0, 
      transition: { 
        duration: 0.5,
        delay: 0.2 + (i * 0.1)
      } 
    })
  };

  return (
    <section id="projects" className="projects-section">
      <AnimatedSection className="projects">
        <motion.h2
          ref={ref}
          initial="hidden"
          animate={controls}
          variants={titleVariants}
        >
          Projects
        </motion.h2>
        {projects.map((proj, index) => (
          <motion.div 
            key={index} 
            className="project-item"
            custom={index}
            initial="hidden"
            animate={controls}
            variants={itemVariants}
          >
            <h3>{proj.title}</h3>
            <span className="period">{proj.period}</span>
            <p>{proj.description}</p>
            <p>
              <strong>Technologies:</strong> {proj.technologies}
            </p>
            <ul className="project-highlights">
              {proj.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
            {proj.link && (
              <a href={proj.link} target="_blank" rel="noopener noreferrer">
                View Project
              </a>
            )}
          </motion.div>
        ))}
      </AnimatedSection>
    </section>
  );
};

export default Projects;
