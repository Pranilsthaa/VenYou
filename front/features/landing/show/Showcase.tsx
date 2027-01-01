"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import {
  ArrowLeft,
  AudioLines,
  Pause,
  Play,
  ScanLine,
  PartyPopper,
  Sparkles,
} from "lucide-react";
import { Component, useEffect, useRef, useState, type ReactNode } from "react";

export type Cue = "gate" | "scan" | "stage";
export type SceneProps = {
  cue: Cue;
  playing: boolean;
  lights: number;
  burst: number;
  onCheer: () => void;
  onScan: () => void;
  onReady: () => void;
};
const Venue = dynamic(() => import("./Venue"), { ssr: false });

class CanvasBoundary extends Component<{
  children: ReactNode;
  onFailure: () => void;
}> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

const control =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors disabled:opacity-60";
// Check once on first visibility. Some browsers expose the API but disallow contexts.
function supportsWebGL() {
  const context = document.createElement("canvas").getContext("webgl2");
  if (!context) return false;
  context.getExtension("WEBGL_lose_context")?.loseContext();
  return true;
}

const looks = ["Sunset", "Ultraviolet", "Lagoon"];

export default function Showcase() {
  const frame = useRef<HTMLDivElement>(null);
  const [mounted, mount] = useState(false);
  const [visible, setVisible] = useState(false);
  const [paused, pause] = useState(true);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [cue, setCue] = useState<Cue>("gate");
  const [burst, setBurst] = useState(0);
  const [lights, setLights] = useState(0);
  const stage = cue === "stage";
  const scanning = cue === "scan";

  useEffect(() => {
    const container = frame.current!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    function preference() {
      pause(motion.matches);
    }
    preference();
    motion.addEventListener("change", preference);
    let checked = false;
    const observe = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      if (entry.isIntersecting && !checked) {
        checked = true;
        if (supportsWebGL()) mount(true);
        else setFallback(true);
      }
    });
    observe.observe(container);
    return () => {
      observe.disconnect();
      motion.removeEventListener("change", preference);
    };
  }, []);

  useEffect(() => {
    if (!scanning) return;
    if (paused || fallback) {
      setCue("stage");
      return;
    }
    const timeout = window.setTimeout(() => setCue("stage"), 1050);
    return () => clearTimeout(timeout);
  }, [scanning, paused, fallback]);

  function scan() {
    if (cue === "gate") setCue(paused || fallback ? "stage" : "scan");
  }

  function cheer() {
    if (stage && !paused) setBurst((n) => n + 1);
  }

  return (
    <div className="mt-6 overflow-hidden rounded-3xl border border-cream/15 bg-[#251c40]">
      <div
        ref={frame}
        className="relative isolate h-[clamp(310px,min(54svh,52vw),550px)] overflow-hidden bg-night max-phone:h-[clamp(290px,42svh,400px)]"
        role="group"
        aria-label="Interactive concert preview"
      >
        <span className="sr-only">
          {stage
            ? "A singer performs with two dancers while the crowd dances in front of the stage."
            : "A sample ticket floats in front of a QR code reader at Gate 01."}
        </span>
        {(!ready || fallback) && (
          <div className="absolute inset-0 z-1 bg-night">
            <Image
              src={stage ? "/show/stage.webp" : "/show/gate.webp"}
              fill
              unoptimized
              alt=""
              className="object-cover max-[500px]:object-contain"
            />
          </div>
        )}
        {!ready && !stage && !scanning && (
          <button
            type="button"
            className="absolute inset-0 z-1"
            aria-label="Enter with the sample pass"
            onClick={scan}
          />
        )}
        {mounted && !fallback && (
          <CanvasBoundary onFailure={() => setFallback(true)}>
            <Venue
              cue={cue}
              playing={visible && !paused}
              lights={lights}
              burst={burst}
              onCheer={cheer}
              onReady={() => setReady(true)}
              onScan={scan}
            />
          </CanvasBoundary>
        )}
        <div className="absolute inset-x-4 top-4 z-2 flex items-center justify-between gap-3 sm:inset-x-6 sm:top-6 pointer-events-none">
          <span className="flex items-center gap-2 rounded-full bg-night/85 px-3.5 py-2 text-xs font-medium text-cream">
            {stage ? (
              <AudioLines size={16} aria-hidden />
            ) : (
              <ScanLine size={16} aria-hidden />
            )}
            {stage ? "02 / Main stage" : "01 / Entrance"}
          </span>
          {ready && !fallback && (
            <button
              type="button"
              aria-label={paused ? "Play animation" : "Pause animation"}
              title={paused ? "Play animation" : "Pause animation"}
              className="pointer-events-auto grid size-11 place-items-center rounded-full bg-night/85 text-cream hover:text-brand"
              onClick={() => pause(!paused)}
            >
              {paused ? (
                <Play size={17} fill="currentColor" />
              ) : (
                <Pause size={17} fill="currentColor" />
              )}
            </button>
          )}
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <div aria-live="polite" className="min-w-0 flex-1 basis-68">
          <h3 className="text-lg">
            {stage
              ? "You’re in."
              : scanning
                ? "Pass accepted"
                : "Your ticket is ready."}
          </h3>
          <p className="mt-1 text-sm text-cream/80">
            {stage
              ? fallback
                ? "Enjoy the show at Afterglow."
                : `Afterglow · Kathmandu · ${looks[lights]} lighting`
              : scanning
                ? "Heading to the stage…"
                : ready && !fallback
                  ? "Tap the ticket or scanner to enter this demo."
                  : "Try the demo pass. No camera or account needed."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 max-[480px]:[&_button]:px-2.5 max-[480px]:[&_button]:gap-1 max-[480px]:[&_button]:text-caption max-[401px]:[&_svg]:hidden">
          {stage ? (
            <>
              <button
                type="button"
                className={
                  control + " border border-cream/30 hover:border-peach"
                }
                onClick={() => {
                  setCue("gate");
                  setBurst(0);
                  setLights(0);
                }}
              >
                <ArrowLeft size={16} aria-hidden />
                Entrance
              </button>
              {ready && !fallback && !paused && (
                <button
                  type="button"
                  className={
                    control + " border border-cream/30 hover:border-peach"
                  }
                  onClick={cheer}
                >
                  <PartyPopper size={16} aria-hidden />
                  Cheer
                </button>
              )}
              {ready && !fallback && (
                <button
                  type="button"
                  className={control + " bg-brand text-night hover:bg-peach"}
                  onClick={() => setLights((n) => (n + 1) % looks.length)}
                >
                  <Sparkles size={16} aria-hidden />
                  Lights
                </button>
              )}
            </>
          ) : (
            <button
              type="button"
              className={control + " bg-brand text-night hover:bg-peach"}
              disabled={scanning}
              onClick={scan}
            >
              <ScanLine size={17} aria-hidden />
              {scanning ? "Scanning…" : "Scan demo ticket"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
