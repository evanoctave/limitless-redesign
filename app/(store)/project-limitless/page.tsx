import type { Metadata } from "next";
import styles from "./project.module.css";

export const metadata: Metadata = {
  title: "Project Limitless",
};

export default function ProjectLimitlessPage() {
  return (
    <article className={`page-width section ${styles.wrap}`}>
      <h1 className={styles.title}>Project Limitless</h1>
      <p className={styles.lead}>Power in Motion. Endless Elevation.</p>
      <div className={styles.body}>
        <p>
          Limitless Industry is built on a simple idea: there is no ceiling.
          Every piece is designed as a tool for movement — engineered fabrics,
          considered fits, and detailing that earns its place.
        </p>
        <p>
          Project Limitless is our ongoing series of releases and collaborations.
          Each drop is numbered and limited. When it&apos;s gone, it&apos;s gone.
        </p>
        <p>
          Stay close. The next elevation is already in motion.
        </p>
      </div>
    </article>
  );
}
