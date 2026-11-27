"use client";

import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { cn } from "@/lib/utils";

const GLYPHS = "01<>/{}[]_#$%&*+=";

interface TextScrambleProps {
  text: string;
  play?: boolean; // start when true (e.g. after the intro)
  speed?: number; // ms per tick
  className?: string;
}

export function TextScramble({ text, play = true, speed = 35, className }: TextScrambleProps) {
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState(text);
  const [scrambling, setScrambling] = useState(false);

  useEffect(() => {
    if (!play || reduce) return;
    let frame = 0;
    const id = setInterval(() => {
      const resolved = frame / 2; // two ticks per character
      if (resolved >= text.length) {
        setScrambling(false);
        setDisplay(text);
        clearInterval(id);
        return;
      }
      setScrambling(true);
      setDisplay(
        text
          .split("")
          .map((ch, i) => (ch === " " || i < resolved ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join(""),
      );
      frame++;
    }, speed);
    return () => {
      clearInterval(id);
      setScrambling(false);
    };
  }, [text, play, reduce, speed]);

  // Keep the real text as the sole DOM text node so h1.textContent/innerText is never garbled;
  // during animation the glyphs render purely via CSS ::before content.
  return (
    <span className={cn("relative inline-block", className)}>
      <span className={scrambling ? "opacity-0" : undefined}>{text}</span>
      {scrambling && (
        <span
          aria-hidden="true"
          data-scramble={display}
          className="pointer-events-none absolute inset-0 whitespace-pre before:content-[attr(data-scramble)]"
        />
      )}
    </span>
  );
}
