"use client";

import { FormEvent, useEffect, useState } from "react";
import { XNodePresentation } from "./XNodePresentation";

const PASSWORD = "1214";
const STORAGE_KEY = "xnode-unlocked";

export function XNodeGate() {
  const [ready, setReady] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    setUnlocked(window.localStorage.getItem(STORAGE_KEY) === "1");
    setReady(true);
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (value.trim() !== PASSWORD) {
      setError(true);
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, "1");
    setUnlocked(true);
  }

  if (!ready) {
    return <div className="min-h-svh bg-ivory" />;
  }

  if (unlocked) {
    return <XNodePresentation />;
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-ivory px-5 text-ink">
      <form onSubmit={onSubmit} className="w-full max-w-xs">
        <p className="font-display text-2xl tracking-[-0.03em] text-ink">OPOPA Partners</p>
        <label className="mt-8 block text-sm text-charcoal" htmlFor="xnode-password">
          Password
        </label>
        <input
          id="xnode-password"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setError(false);
          }}
          className="mt-2 w-full border border-border bg-white-warm px-3 py-2.5 text-ink outline-none transition-colors focus:border-accent"
          autoFocus
        />
        {error ? <p className="mt-2 text-sm text-accent">Wrong password.</p> : null}
        <button
          type="submit"
          className="mt-5 w-full bg-accent px-3 py-2.5 text-sm font-medium text-white transition-opacity hover:opacity-90"
        >
          Enter
        </button>
      </form>
    </div>
  );
}
