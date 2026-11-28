"use client";

import { useEffect, useRef } from "react";
import { Hand } from "lucide-react";
import { createWaterRenderer } from "./waterRenderer";
import "./water-scene.css";

const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(value, limit));

export default function WaterScene({ paused }: { paused: boolean }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const ballRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const refresh = useRef<() => void>(() => {});
  useEffect(() => {
    pausedRef.current = paused;
    refresh.current();
  }, [paused]);

  useEffect(() => {
    const root = rootRef.current!, ball = ballRef.current!, canvas = canvasRef.current!;
    let renderer: ReturnType<typeof createWaterRenderer> = null;
    let disposed = false, visible = true, raf = 0, previous = 0, size = 1;
    let time = 1.8, waveAge = 5, pressure = 0, x = 0, y = 0, vx = 0, vy = 0;
    let goalX = 0, goalY = 0, contactX = -.3, contactY = .4;
    let active: number | null = null, startX = 0, startY = 0, hoverTime = 0;
    let lastDraw = 0;
    function wake() {
      if (!raf && visible && !document.hidden && !disposed) raf = requestAnimationFrame(frame);
    }
    function measure() {
      size = Math.max(1, ball.offsetWidth);
      renderer?.resize(size);
      lastDraw = 0;
      wake();
    }
    function frame(now: number) {
      raf = 0;
      if (!visible || document.hidden || disposed) { previous = 0; return; }
      const dt = Math.min(previous ? (now - previous) / 1000 : 1/60, .032);
      previous = now;
      if (!pausedRef.current) time += dt;
      waveAge = Math.min(5, waveAge + dt);
      vx += (170 * (goalX - x) - 13 * vx) * dt;
      vy += (170 * (goalY - y) - 13 * vy) * dt;
      x += vx * dt; y += vy * dt;
      pressure += ((active !== null ? 1 : 0) - pressure) * (1 - Math.exp(-dt * 14));
      const impact = Math.exp(-waveAge * 2.7);
      const wobble = Math.sin(waveAge * 15) * impact;
      const bob = Math.sin(time * .91) * .013;
      const stretch = clamp((vx - vy) / size, .4) * .10 + wobble * .037;
      ball.style.transform = `translate3d(${x}px,${y + size * bob}px,0) rotate(${clamp(x / size * 24, 6)}deg) scale(${1 + stretch + pressure * .025},${1 - stretch - pressure * .033})`;
      root.style.setProperty("--shadow-x", `${x * .57}px`);
      root.style.setProperty("--shadow-scale", String(1.03 + y / size * .55 + bob));
      // Keep the pointer spring at display refresh rate and shade at 30 fps.
      if (renderer && (lastDraw === 0 || now - lastDraw >= 32)) {
        renderer.draw({ time, waveAge, agitation: impact, pressure, x: contactX, y: contactY, driftX: x / size, driftY: y / size });
        lastDraw = now;
        root.dataset.rendered = "true";
      }
      if (!pausedRef.current || active !== null || waveAge < 3.4 || Math.abs(vx) + Math.abs(vy) + Math.abs(goalX-x) + Math.abs(goalY-y) > .05) wake();
      else previous = 0;
    }
    function contact(e: PointerEvent) {
      const box = ball.getBoundingClientRect();
      contactX = (2 * (e.clientX - box.left) / box.width - 1) * 1.12;
      contactY = (1 - 2 * (e.clientY - box.top) / box.height) * 1.12;
      const length = Math.max(1, Math.hypot(contactX, contactY) / .96);
      contactX /= length; contactY /= length;
      root.style.setProperty("--touch-x", `${50 + contactX * 44}%`);
      root.style.setProperty("--touch-y", `${50 - contactY * 44}%`);
    }
    function ripple() {
      waveAge = 0;
      const ring = ball.querySelector<HTMLElement>(".water-touch-ring");
      if (!pausedRef.current) ring?.animate([
        { opacity: .65, transform: "translate(-50%,-50%) scale(.05)" },
        { opacity: 0, transform: "translate(-50%,-50%) scale(1)" },
      ], { duration: 720, easing: "ease-out" });
      wake();
    }
    function down(e: PointerEvent) {
      if (active !== null || e.button !== 0) return;
      active = e.pointerId; startX = e.clientX; startY = e.clientY;
      ball.setPointerCapture(active);
      root.dataset.held = "true";
      contact(e); ripple();
    }
    function move(e: PointerEvent) {
      if (active !== null && e.pointerId !== active) return;
      if (active !== null) {
        goalX = clamp((e.clientX-startX)*.63, size*.22);
        goalY = clamp((e.clientY-startY)*.63, size*.19);
      } else if (e.pointerType === "mouse" && !pausedRef.current) {
        contact(e);
        goalX = contactX * size * .019; goalY = -contactY * size * .019;
        if (performance.now() - hoverTime > 950) { waveAge = .13; hoverTime = performance.now(); }
      }
      wake();
    }
    function release(e: PointerEvent) {
      if (active !== e.pointerId) return;
      active = null; goalX = goalY = 0;
      delete root.dataset.held;
      ripple();
    }
    function leave() { if (active === null) { goalX = goalY = 0; wake(); } }
    function activate(e: MouseEvent) {
      if (e.detail !== 0) return;
      contactX = -.25; contactY = .35;
      root.style.setProperty("--touch-x","39%"); root.style.setProperty("--touch-y","35%");
      vy = size * .45; ripple();
    }
    function visibility() {
      previous = 0;
      if (document.hidden || !visible) { cancelAnimationFrame(raf); raf = 0; }
      else wake();
    }
    const scene = new Image();
    function setup() {
      if (disposed || !scene.naturalWidth) return;
      renderer = createWaterRenderer(canvas, scene);
      measure();
    }
    function lost(event: Event) {
      event.preventDefault(); renderer = null; delete root.dataset.rendered; wake();
    }
    scene.onload = setup;
    scene.src = "/images/biki-water.webp";
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", setup);
    const resize = new ResizeObserver(measure); resize.observe(ball);
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; visibility(); });
    observer.observe(root);
    ball.addEventListener("pointerdown", down);
    ball.addEventListener("pointermove", move);
    ball.addEventListener("pointerup", release);
    ball.addEventListener("lostpointercapture", release);
    ball.addEventListener("pointercancel", release);
    ball.addEventListener("pointerleave", leave);
    ball.addEventListener("click", activate);
    document.addEventListener("visibilitychange", visibility);
    refresh.current = wake;
    measure();
    return () => {
      disposed = true; cancelAnimationFrame(raf); refresh.current = () => {};
      scene.onload = null; renderer?.dispose(); resize.disconnect(); observer.disconnect();
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", setup);
      ball.removeEventListener("pointerdown", down); ball.removeEventListener("pointermove", move);
      ball.removeEventListener("pointerup", release); ball.removeEventListener("pointercancel", release);
      ball.removeEventListener("lostpointercapture", release); ball.removeEventListener("pointerleave", leave);
      ball.removeEventListener("click", activate); document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return <div className="biki-stage" ref={rootRef} data-water-paused={paused}>
    <div className="water-studio">
      <div className="water-landing" aria-hidden="true"><i/><i/><i/></div>
      <div className="water-beads" aria-hidden="true"><i/><i/><i/><i/><i/></div>
      <button className="water-ball" ref={ballRef} type="button" aria-label="Ripple the water sphere" aria-describedby="water-gesture">
        <canvas ref={canvasRef} aria-hidden="true"/>
        <span className="water-touch-ring" aria-hidden="true"/>
      </button>
      <span className="water-hint" id="water-gesture"><Hand size={15} strokeWidth={1.7} aria-hidden="true"/>Touch or drag the water</span>
    </div>
  </div>;
}
