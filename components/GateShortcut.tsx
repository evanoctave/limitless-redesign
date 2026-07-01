"use client";

import { useEffect } from "react";

// Must match SESSION_KEY in app/page.tsx
const SESSION_KEY = "lmt_gate";

/**
 * Dev/editing helper: Ctrl+Shift+L clears the unlocked session and
 * sends you back to the password gate from anywhere on the site.
 */
export default function GateShortcut() {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === "l") {
        e.preventDefault();
        document.cookie = `${SESSION_KEY}=; max-age=0; path=/`;
        window.location.href = "/";
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return null;
}
