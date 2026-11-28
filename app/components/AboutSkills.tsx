"use client";

import { useMotionPreference } from "./useMotionPreference";

import Image from "next/image";
import dynamic from "next/dynamic";
import {
  Component, useCallback, useEffect, useRef, useState, useSyncExternalStore,
  type CSSProperties, type ReactNode,
} from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Box, ChevronDown, Compass, Focus, MapPin } from "lucide-react";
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
  const [selected, setSelected] = useState<string | null>(null);
  return (
    <>
      <Section id="about">
        <Heading title="A little" emphasis="about me.">I study Computer Science and Engineering at Barak Valley Engineering College, ASTU (2024–2028). My work spans medical imaging, applied machine learning, and public technology in Assam.</Heading>
        <div className="as-about-grid">
          <Study kind="about" />
          <div className="as-about-content">
            <div className="as-quote aero-glass">
              <Image className="bio-portrait" src="/images/biki-portrait.webp" alt="Biki Kalita" width={800} height={1000} sizes="(max-width: 660px) 33vw, 15vw"/>
              <div><p>From research to practical AI systems.</p>
                <span>Biki Kalita · Machine Learning Engineer</span></div>
            </div>
            <dl className="as-facts">
              {[
                { label: "Location", value: "Assam, India", Icon: MapPin },
                { label: "Focus", value: "Explainable AI", Icon: Focus },
                { label: "Role", value: "ML Engineer", Icon: Compass },
              ].map(({ label, value, Icon }) => (
                <div key={label} className="aero-glass">
                  <dt><Icon size={15} aria-hidden="true" />{label}</dt><dd>{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="resume-records" aria-label="Experience">
          <article className="aero-glass"><small>July 2026</small><h3>Technical Intern</h3><strong>DITEC, Government of Assam</strong><p>Prototyped tourism booking flows, built attendance and email request tools, and created Tableau dashboards.</p></article>
          <article className="aero-glass"><small>July 2026</small><h3>Academic Intern</h3><strong>TIH, IIT Guwahati</strong><p>Developed a capstone on brain tumour classification and segmentation using explainable AI.</p></article>
          <article className="aero-glass"><small>January–March 2026</small><h3>Chief Technical Officer</h3><strong>Ecognix Technologies</strong><p>Led software architecture and product development, including backend services, REST APIs, and deployment workflows.</p></article>
        </div>
        <p className="case-links"><a href="https://pwskills.com/learn/certificate/35c11be6-a34a-46c2-ae79-9941065da78a/">Generative AI for All · PW Skills, April 2026</a></p>
      </Section>
      <Section id="skills">
        <Heading title="Skills in" emphasis="orbit.">The tools I use to prepare data, train models, and bring them into applications.</Heading>
        <Study kind="skills" />
        <TechMarquee />
        <div className="as-category-grid">
          {categories.map(({ name, tools, Icon, project }) => {
            const open = selected === name;
            const panel = "skill-project-" + project.key;
            return <article key={name} className="as-category aero-glass">
              <h3><button type="button" aria-expanded={open} aria-controls={panel} onClick={() => setSelected(open ? null : name)}>
                <span className="as-category-icon"><Icon size={20} strokeWidth={1.7} aria-hidden="true"/></span>
                <span>{name}</span><ChevronDown className="as-disclose" size={16} aria-hidden="true"/>
              </button></h3>
              <p>{tools.join(" · ")}</p>
              <div className="as-related" id={panel} inert={!open} aria-hidden={!open}>
                <div><button type="button" onClick={() => window.dispatchEvent(new CustomEvent("portfolio:inspect", {detail: project.key}))}>
                  <Box size={16} aria-hidden="true"/>{project.title}
                </button></div>
              </div>
            </article>;
          })}
        </div>
      </Section>
    </>
  );
}
