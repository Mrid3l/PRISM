
import { useEffect, useState } from "react";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import "./CustomCursor.css";

type CursorMode = "default" | "text" | "hand";

function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [mode, setMode] = useState<CursorMode>("default");
  const [pressed, setPressed] = useState(false);
  const reduceMotion = useReducedMotion();

  const x = useMotionValue(-100);
  const y = useMotionValue(-100);

  const springX = useSpring(x, {
    stiffness: reduceMotion ? 1200 : 850,
    damping: reduceMotion ? 100 : 38,
    mass: 0.15,
  });

  const springY = useSpring(y, {
    stiffness: reduceMotion ? 1200 : 850,
    damping: reduceMotion ? 100 : 38,
    mass: 0.15,
  });

  useEffect(() => {
    const finePointer = window.matchMedia(
      "(pointer: fine) and (min-width: 761px)"
    );

    if (!finePointer.matches) return;

    setEnabled(true);
    document.body.classList.add("prism-cursor-enabled");

    const handleMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);

      const target = event.target;
      if (!(target instanceof Element)) return;

      const interactive = target.closest(
        "a, button, [role='button'], summary, label, .prism-feature-card, .prism-step, .prism-mode-switch"
      );

      const editable = target.closest(
        "input, textarea, select, [contenteditable='true'], [role='textbox']"
      );

      if (interactive) {
        setMode("hand");
      } else if (editable) {
        setMode("text");
      } else {
        setMode("default");
      }
    };

    const handleDown = () => setPressed(true);
    const handleUp = () => setPressed(false);

    const handleLeave = () => {
      x.set(-100);
      y.set(-100);
      setPressed(false);
      setMode("default");
    };

    window.addEventListener("pointermove", handleMove, { passive: true });
    window.addEventListener("pointerdown", handleDown);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("blur", handleLeave);

    return () => {
      document.body.classList.remove("prism-cursor-enabled");
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerdown", handleDown);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("blur", handleLeave);
    };
  }, [x, y]);

  if (!enabled) return null;

  return (
    <motion.svg
      className={`prism-custom-cursor cursor-${mode}`}
      viewBox="0 0 32 40"
      aria-hidden="true"
      style={{ x: springX, y: springY }}
      animate={{
        scale: pressed ? 0.88 : 1,
        opacity: 1,
      }}
      transition={{
        type: "spring",
        stiffness: 500,
        damping: 30,
      }}
    >
      {mode === "default" && (
        <path
          d="M3 2.5V32L11 23.5L17 37L21 35L15 22.5H29L3 2.5Z"
          fill="rgba(255,255,255,.10)"
          stroke="rgba(255,255,255,.88)"
          strokeWidth="1.15"
          strokeLinejoin="round"
        />
      )}

      {mode === "text" && (
        <path
          d="M16 7V33M11 7H21M11 33H21"
          fill="none"
          stroke="rgba(255,255,255,.88)"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
      )}

      {mode === "hand" && (
        <path
          d="M11.5 19V9.5C11.5 8.4 12.3 7.5 13.3 7.5C14.4 7.5 15.2 8.4 15.2 9.5V18.5V6.5C15.2 5.4 16 4.5 17.1 4.5C18.2 4.5 19 5.4 19 6.5V18V8.5C19 7.4 19.8 6.5 20.9 6.5C22 6.5 22.8 7.4 22.8 8.5V19V12.5C22.8 11.4 23.6 10.5 24.7 10.5C25.8 10.5 26.6 11.4 26.6 12.5V25.5C26.6 31.2 23.2 35.5 17.8 35.5H16.2C12.9 35.5 10.5 33.7 8.7 31.1L4.5 25.1C3.8 24.1 4.1 22.8 5.1 22.2C6 21.6 7.1 21.9 7.8 22.7L11.5 26.5V19Z"
          fill="rgba(255,255,255,.10)"
          stroke="rgba(255,255,255,.9)"
          strokeWidth="1.15"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
    </motion.svg>
  );
}

export default CustomCursor;
