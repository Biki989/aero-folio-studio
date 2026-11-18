"use client";

import { useMotionPreference } from "./useMotionPreference";

import dynamic from "next/dynamic";
import {
  Component, useCallback, useEffect, useRef, useState, useSyncExternalStore,
  type CSSProperties, type ReactNode,
} from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Compass, Focus, MapPin, Quote } from "lucide-react";
import { categories, skills, technologies } from "./toolkit";
import StudyArt from "./StudyArt";
import "./study-sections.css";

const LiveStudy = dynamic(() => import("./GlassStudies"), { ssr: false });
const preferenceQuery = "(prefers-reduced-motion: reduce), (prefers-reduced-data: reduce)";

type BrowserConnection = EventTarget & { saveData?: boolean };
type NavigatorWithConnection = Navigator & { connection?: BrowserConnection };
const serverPreference = () => true;
function getPreferences() {
  return window.matchMedia(preferenceQuery).matches ||
    Boolean((navigator as NavigatorWithConnection).connection?.saveData);
}
function subscribePreferences(onChange: () => void) {
  const query = window.matchMedia(preferenceQuery);
  const connection = (navigator as NavigatorWithConnection).connection;
  query.addEventListener("change", onChange);
  connection?.addEventListener("change", onChange);
  return () => {
    query.removeEventListener("change", onChange);
    connection?.removeEventListener("change", onChange);
  };
}

let webGLAvailable: boolean | undefined;
function canRenderStudy() {
  if (webGLAvailable !== undefined) return webGLAvailable;
  try {
    const context = document.createElement("canvas").getContext("webgl2", {
      failIfMajorPerformanceCaveat: true, powerPreference: "low-power",
    });
    webGLAvailable = Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    webGLAvailable = false;
  }
  return webGLAvailable;
}

class StudyBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function ToolkitArt() {
  return (
    <div className="as-static-orbs">
      {skills.map(({ name, color, tint, Icon }) => (
        <div className="as-skill-item" key={name} style={{ "--orb-hue": tint, "--glyph-hue": color } as CSSProperties}>
          <span className="as-static-orb"><Icon aria-hidden="true" strokeWidth={1.75} /></span>
          <span className="as-orb-name">{name}</span>
        </div>
      ))}
    </div>
  );
}

function Study({ kind }: { kind: "about" | "skills" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const reduced = useSyncExternalStore(subscribePreferences, getPreferences, serverPreference);
  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => { setFailed(true); setReady(false); }, []);
  useEffect(() => {
    if (!ref.current || reduced) return;
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting && canRenderStudy());
      if (!entry.isIntersecting) setReady(false);
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [reduced]);
  const live = !reduced && !failed && visible;
  return (
    <div className={`as-study as-study-${kind}`} ref={ref} role="img"
      aria-label={kind === "about" ? "Six floating aqua glass sculptures" : `Skills in orbit: ${skills.map(skill => skill.name).join(", ")}`}>
      <div className="as-orbital-guides" aria-hidden="true"><i/><i/></div>
      <div className="as-fallback" aria-hidden="true" style={{ opacity: live && ready ? 0 : 1 }}>
        {kind === "about" ? <StudyArt /> : <ToolkitArt />}
      </div>
      {live && (
        <div className="as-canvas" aria-hidden="true">
          <StudyBoundary onFail={onFail}><LiveStudy kind={kind} onReady={onReady} onFail={onFail} /></StudyBoundary>
        </div>
      )}
    </div>
  );
}

function Heading({ title, emphasis, children }: { title: string; emphasis: string; children: ReactNode }) {
  return (
    <div className="as-section-heading">
      <h2>{title} <em>{emphasis}</em></h2>
      <p>{children}</p>
    </div>
  );
}

function Section({ id, children }: { id: string; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: section, offset: ["start end", "start center"] });
  const scale = useTransform(scrollYProgress, [0, 0.8], [0.986, 1]);
  const filter = useTransform(scrollYProgress, [0, 0.75], ["blur(1.2px)", "blur(0px)"]);
  const reduced = useMotionPreference();
  return (
    <motion.section ref={section} id={id} className={`as-section as-${id} section-shell`}
      style={reduced ? undefined : { scale, filter }}
      initial={false} whileInView={reduced ? undefined : { y: [5, 0] }}
      transition={{ duration: 0.45, ease: "easeOut" }} viewport={{ once: true, amount: 0.08 }}>
      {children}
    </motion.section>
  );
}

function TechMarquee() {
  return (
    <div className="as-marquee" aria-label="Additional technologies">
      <div className="as-marquee-track">
        {[0, 1].map(copy => (
          <ul key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {technologies.map(name => <li key={name}>{name}</li>)}
          </ul>
        ))}
      </div>
    </div>
  );
}

export default function AboutSkills() {
  return (
    <>
      <Section id="about">
        <Heading title="A little" emphasis="about me.">My background, interests, and the work I want to do next.</Heading>
        <div className="as-about-grid">
          <Study kind="about" />
          <div className="as-about-content">
            <blockquote className="as-quote aero-glass">
              <Quote size={28} aria-hidden="true" strokeWidth={1.6} />
              <p>[YOUR BIO]</p>
              <cite>[YOUR NAME]</cite>
            </blockquote>
            <dl className="as-facts">
              {[
                { label: "Location", value: "[YOUR LOCATION]", Icon: MapPin },
                { label: "Focus", value: "[YOUR FOCUS]", Icon: Focus },
                { label: "Role", value: "[YOUR ROLE]", Icon: Compass },
              ].map(({ label, value, Icon }) => (
                <div key={label} className="aero-glass">
                  <dt><Icon size={15} aria-hidden="true" />{label}</dt><dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>
      <Section id="skills">
        <Heading title="Skills in" emphasis="orbit.">An example stack for training models, working with data, and running systems in production.</Heading>
        <Study kind="skills" />
        <TechMarquee />
        <div className="as-category-grid">
          {categories.map(({ name, tools, Icon }) => (
            <article key={name} className="as-category aero-glass">
              <span className="as-category-icon"><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span>
              <h3>{name}</h3><p>{tools.join(" · ")}</p>
            </article>
          ))}
        </div>
      </Section>
    </>
  );
}
