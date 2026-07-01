import Image from "next/image";
import Link from "next/link";
import styles from "./page.module.css";

export default function SplashPage() {
  return (
    <main className={styles.splash}>
      <Link href="/home" className={styles.enter} aria-label="Enter Limitless Industry">
        <Image
          src="/logo/infinity.svg"
          alt="Limitless Industry"
          width={20}
          height={20}
          priority
          className={styles.infinity}
        />
      </Link>
    </main>
  );
}
