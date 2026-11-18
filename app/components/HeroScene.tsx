"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import "./hero-scene.css";

const LiveWater = dynamic(() => import("./LiveWater"), { ssr: false });

type NetworkInfo = EventTarget & { saveData?: boolean };
function connection() {
  return (navigator as Navigator & { connection?: NetworkInfo }).connection;
}
function subscribePreferences(onChange: () => void) {
  const preferences = [matchMedia("(prefers-reduced-motion: reduce)"), matchMedia("(prefers-reduced-data: reduce)")];
  preferences.forEach(query => query.addEventListener("change", onChange));
  connection()?.addEventListener("change", onChange);
  return () => {
    preferences.forEach(query => query.removeEventListener("change", onChange));
    connection()?.removeEventListener("change", onChange);
  };
}
function liveEnabled() {
  return !matchMedia("(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)").matches && !connection()?.saveData;
}
const serverDisabled = () => false;

class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { window.dispatchEvent(new Event("aero:scene-unavailable")); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function HeroScene() {
  const enabled = useSyncExternalStore(subscribePreferences, liveEnabled, serverDisabled);
  const [capable, setCapable] = useState(false);
  const [visible, setVisible] = useState(true);
  const [pageActive, setPageActive] = useState(true);
  const [paused, setPaused] = useState(false);
  const [attempt, setAttempt] = useState(false);
  const probeMode = useRef<string | null>(null);

  useEffect(() => {
    const hero = document.getElementById("home") || document.querySelector("main > section");
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (hero) observer.observe(hero);
    const playbackChanged = (event: Event) => setPaused((event as CustomEvent<boolean>).detail);
    window.addEventListener("aero:motion", playbackChanged);
    const enableLive = () => setAttempt(true);
    window.addEventListener("aero:enable-live", enableLive);
    const pageChanged = () => setPageActive(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", pageChanged);
    return () => {
      observer.disconnect();
      window.removeEventListener("aero:motion", playbackChanged);
      window.removeEventListener("aero:enable-live", enableLive);
      document.removeEventListener("visibilitychange", pageChanged);
    };
  }, []);

  useEffect(() => {
    if (!enabled || !visible || !pageActive || capable) return;
    // Defer shader compilation and the Three bundle until after the first paint.
    const probe = () => {
      const mode = attempt ? "requested" : "automatic";
      if (probeMode.current === mode) return;
      probeMode.current = mode;
      try {
        if (!window.WebGL2RenderingContext) return;
        const gl = document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: !attempt });
        if (!gl) {
          window.dispatchEvent(new Event(attempt ? "aero:scene-unavailable" : "aero:live-available"));
          return;
        }
        // SwiftShader / llvmpipe would slow page interaction even at low DPR.
        const details = gl.getExtension("WEBGL_debug_renderer_info");
        const renderer = details ? String(gl.getParameter(details.UNMASKED_RENDERER_WEBGL)) : "";
        const available = !/swiftshader|llvmpipe|software rasterizer/i.test(renderer);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        if (available || attempt) setCapable(true);
        else window.dispatchEvent(new Event("aero:live-available"));
      } catch { window.dispatchEvent(new Event("aero:scene-unavailable")); }
    };
    if (typeof window.requestIdleCallback === "function") {
      const id = window.requestIdleCallback(probe, { timeout: 2000 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(probe, 450);
    return () => clearTimeout(timer);
  }, [enabled, visible, pageActive, capable, attempt]);

  return <div className="aero-world" aria-hidden="true">
    <div aria-hidden="true" className="water-glints"><i/><i/><i/></div>
    {enabled && capable && <SceneBoundary><LiveWater active={visible && pageActive && !paused} /></SceneBoundary>}
  </div>;
}
