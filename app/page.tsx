"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import styles from "./page.module.css";

const PASSWORD = "morg@n";
const SESSION_KEY = "lmt_gate";
const SESSION_MAX_AGE = 60 * 60 * 48; // 48 hours

function hasGateSession(): boolean {
  return document.cookie
    .split("; ")
    .some((c) => c === `${SESSION_KEY}=true`);
}

function setGateSession() {
  document.cookie = `${SESSION_KEY}=true; max-age=${SESSION_MAX_AGE}; path=/`;
}

export default function GatePage() {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  // If already unlocked and the session hasn't expired, skip the gate.
  useEffect(() => {
    if (hasGateSession()) {
      router.replace("/splash");
    } else {
      setReady(true);
    }
  }, [router]);

  const handleClick= () => {
    alert("Welcome.");
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (value === PASSWORD) {
      setGateSession();
      router.replace("/splash");
    } else {
      setError(true);
      setValue("");
    }
  }

  // Avoid flashing the form while we check the session.
  if (!ready) return null;

  return (
    <main className={styles.gate}>
      <form className={styles.form} onSubmit={onSubmit}>
        <p className={styles.randomTung}>
          LIMITLESS INDUSTRY
        </p>
        <p className={styles.anotherRandomTung}>
          Power in Motion. Endless Elevation
          </p>
        <label htmlFor="gate-pw" className={styles.label}>
          Enter password
        </label>
        <input
          id="gate-pw"
          type="password"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(false);
          }}
          className={styles.input}
          autoFocus
          autoComplete="off"
        />
        <button type="submit" className={styles.button}>
          Enter
        </button>
        {error && <p className={styles.error}></p>}
      </form>
    </main>
  );
}
