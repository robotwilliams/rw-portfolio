"use client";

import { sendGTMEvent } from "@next/third-parties/google";
import { useEffect, useState, useSyncExternalStore } from "react";
import { preload } from "react-dom";
import { BOOT_LINES } from "@/lib/boot-messages";

// Time each step stays up before the next one, in milliseconds.
// POWER_OFF matches the boot-off animation in boot.css.
const COMMAND = 340;
const OUTPUT = 180;
const LAST_LINE = 450;
const POWER_OFF = 350;
const STILL = 1500;

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCED_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function usePrefersReducedMotion() {
  return useSyncExternalStore(
    subscribeToMotion,
    () => window.matchMedia(REDUCED_MOTION).matches,
    () => false,
  );
}

interface BootScreenProps {
  /** Must be stable between renders. */
  onDone: () => void;
}

export default function BootScreen({ onDone }: BootScreenProps) {
  preload("/images/boot/logo-B-sparks.png", { as: "image" });

  const reducedMotion = usePrefersReducedMotion();
  const [step, setStep] = useState(1);
  const [closing, setClosing] = useState(false);
  const shown = reducedMotion ? BOOT_LINES.length : step;

  useEffect(() => {
    const close = () => setClosing(true);

    function nextStep(): [() => void, number] {
      if (reducedMotion) return [onDone, STILL];
      if (closing) return [onDone, POWER_OFF];
      if (step === BOOT_LINES.length) return [close, LAST_LINE];
      const { kind } = BOOT_LINES[step - 1];
      return [() => setStep(step + 1), kind === "command" ? COMMAND : OUTPUT];
    }

    const timer = setTimeout(...nextStep());
    return () => clearTimeout(timer);
  }, [step, closing, reducedMotion, onDone]);

  // Once it is closing there is nothing left to skip
  useEffect(() => {
    if (closing) return;

    const skip = () => {
      sendGTMEvent({ event: "boot_skip" });
      if (reducedMotion) onDone();
      else setClosing(true);
    };
    window.addEventListener("keydown", skip);
    window.addEventListener("pointerdown", skip);
    return () => {
      window.removeEventListener("keydown", skip);
      window.removeEventListener("pointerdown", skip);
    };
  }, [closing, reducedMotion, onDone]);

  return (
    <div className="boot" data-closing={closing || undefined}>
      <p className="sr-only" role="status">
        robotOS is starting. Press any key to skip.
      </p>
      <div className="boot-logo" aria-hidden="true" />
      <div className="boot-log" aria-hidden="true">
        {BOOT_LINES.slice(0, shown).map(({ kind, text, status }) => (
          <div key={text} className={`boot-line ${kind}`}>
            <span>{text}</span>
            {status && <span className="boot-status">[ {status} ]</span>}
          </div>
        ))}
      </div>
      <div className="boot-footer" aria-hidden="true">
        <div className="boot-progress">
          {BOOT_LINES.map(({ text }, index) => (
            <span key={text} data-filled={index < shown || undefined} />
          ))}
        </div>
        <p className="boot-hint">Press any key or tap to skip</p>
      </div>
    </div>
  );
}
