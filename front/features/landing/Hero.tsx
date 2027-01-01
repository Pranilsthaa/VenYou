"use client";

import { useEffect, useRef, type ReactNode } from "react";
import styles from "./hero.module.css";

export default function Hero({ children }: { children: ReactNode }) {
  const hero = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = hero.current;
    if (!root) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;
    let x = 0,
      y = 0,
      targetX = 0,
      targetY = 0;

    // All six planes share one frame. Stop scheduling when the pointer settles.
    const draw = () => {
      frame = 0;
      if (!motion.matches) return;
      x += (targetX - x) * 0.12;
      y += (targetY - y) * 0.12;
      root.style.setProperty(
        "--travel",
        Math.min(window.scrollY, root.offsetHeight) + "px",
      );
      root.style.setProperty("--mx", x + "px");
      root.style.setProperty("--my", y + "px");
      if (Math.abs(targetX - x) + Math.abs(targetY - y) > 0.1) schedule();
    };
    function schedule() {
      if (!frame && motion.matches) frame = requestAnimationFrame(draw);
    }
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      targetX = (0.5 - e.clientX / window.innerWidth) * 36;
      targetY = (0.5 - e.clientY / window.innerHeight) * 18;
      schedule();
    }
    function reset() {
      targetX = targetY = 0;
      schedule();
    }
    root.addEventListener("pointermove", move);
    root.addEventListener("pointerleave", reset);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", reset);
    schedule();
    return () => {
      cancelAnimationFrame(frame);
      root.removeEventListener("pointermove", move);
      root.removeEventListener("pointerleave", reset);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", reset);
    };
  }, []);

  return (
    <section
      ref={hero}
      aria-labelledby="welcome-title"
      className={`${styles.hero} relative isolate h-[clamp(720px,100svh,1120px)] overflow-hidden max-[551px]:h-[clamp(745px,100svh,985px)]`}
    >
      <div
        aria-hidden
        className={`${styles.scene} pointer-events-none absolute inset-0 -z-1`}
      >
        <div
          className={`${styles.sky} -top-[1%] h-[103%] w-[104%] max-desk:w-[168%]`}
        />
        <div
          className={`${styles.sun} top-[53%] aspect-square w-[clamp(136px,18svh,212px)] rounded-full max-[551px]:top-[56%] max-[551px]:w-[min(15svh,145px)]`}
        />
        <div
          className={`${styles.peaks} -bottom-[2%] h-[66%] w-[106%] max-[961px]:h-[59%] max-[961px]:w-[116%] max-[761px]:h-[54%] max-[761px]:w-[125%] max-[551px]:h-[48%] max-[551px]:w-[127%]`}
        />
        <div
          className={`${styles.valley} -bottom-[2%] h-[61.6%] w-[106%] max-[961px]:h-[53.2%] max-[961px]:w-[115%] max-[761px]:h-[49%] max-[761px]:w-[119%] max-[551px]:h-[43.4%] max-[551px]:w-[128%]`}
        />
        <div
          className={`${styles.stage} bottom-[3%] aspect-1000/460 h-[51%] max-desk:bottom-[6%] max-desk:h-[min(48%,84vw)]`}
        />
        <div
          className={`${styles.audience} -bottom-[3%] h-[42.65%] w-[108%] min-w-[1200px] max-desk:h-[35.3%] max-desk:min-w-[1030px]`}
        />
      </div>
      {children}
    </section>
  );
}
