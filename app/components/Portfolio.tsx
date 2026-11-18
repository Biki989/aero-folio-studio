"use client";

import { useMotionPreference } from "./useMotionPreference";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { MotionConfig, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { Aperture, ArrowUpToLine, BriefcaseBusiness, ChevronDown, Code2, FolderOpen, Layers3, Mail, Moon, Mouse, Orbit, Pause, Play, Sparkle, Sun, UserRound } from "lucide-react";
import profile from "../profile.json";
import HeroScene from "./HeroScene";
import AboutSkills from "./AboutSkills";
import Projects, { projectCount } from "./Projects";
import { categories, skills } from "./toolkit";
import Contact from "./Contact";

const pages = ["Home", "About", "Skills", "Work", "Contact"];
const stats = [
  { value: String(projectCount).padStart(2, "0"), label: "Projects", Icon: FolderOpen, href: "#work" },
  { value: String(skills.length).padStart(2, "0"), label: "Core skills", Icon: Code2, href: "#skills" },
  { value: String(categories.length).padStart(2, "0"), label: "Focus areas", Icon: Layers3, href: "#skills" },
];

function OrbBrand({ footer = false }: {footer?: boolean}) {
  return <a className={"brand" + (footer ? " brand-footer" : "")} href="#home" aria-label={profile["[YOUR NAME]"] + ", home"}>
    <span className="brand-orb" aria-hidden="true" />
    <span>{profile["[YOUR NAME]"]}</span>
  </a>;
}

function Cursor() {
  const x = useMotionValue(-80);
  const y = useMotionValue(-80);
  const scale = useMotionValue(0);
  const spring = { stiffness: 420, damping: 30, mass: 0.35 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);
  const zoom = useSpring(scale, spring);
  useEffect(() => {
    const preference = matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    function move(event: PointerEvent) {
      if (!preference.matches || event.pointerType !== "mouse" || document.documentElement.dataset.paused === "true") { scale.set(0); return; }
      x.set(event.clientX + 8);
      y.set(event.clientY + 10);
      const target = event.target;
      scale.set(target instanceof Element && target.closest("button,a,input,textarea,label") ? 1.5 : 0.85);
    }
    const hide = () => scale.set(0);
    window.addEventListener("pointermove", move, {passive: true});
    document.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
    return () => { window.removeEventListener("pointermove", move); document.removeEventListener("pointerleave", hide); window.removeEventListener("blur", hide); };
  }, [x,y,scale]);
  return <motion.div className="orb-cursor" aria-hidden="true" style={{x:sx, y:sy, scale:zoom}} />;
}

function Navigation({ active, toggle, twilight }: { active: string; toggle: () => void; twilight: boolean }) {
  const tabs = pages.map(item => <a key={item} className={active === item.toLowerCase() ? "active" : ""} aria-current={active === item.toLowerCase() ? "location" : undefined} href={"#" + item.toLowerCase()}>{item}</a>);
  return <header className="navbar-shell">
    <div className="navbar">
      <OrbBrand />
      <nav className="nav-main" aria-label="Primary navigation">{tabs}</nav>
      <div className="nav-tools">
        <button className="theme-toggle" type="button" aria-label={twilight ? "Switch to daylight theme" : "Switch to twilight theme"} aria-pressed={twilight} title={twilight ? "Daylight theme" : "Twilight theme"} onClick={toggle}>
          <span className={!twilight ? "selected" : ""}><Sun size={15}/></span><span className={twilight ? "selected" : ""}><Moon size={14}/></span>
        </button>
        <a className="glossy-btn hire-btn" href="#contact"><Mail size={15}/>Hire me</a>
      </div>
    </div>
    <nav className="mobile-navigation" aria-label="Mobile navigation">{tabs}</nav>
  </header>;
}

function Hero({ paused, toggleMotion }: { paused:boolean; toggleMotion:() => void }) {
  const ref = useRef<HTMLElement>(null);
  const [manualLive, setManualLive] = useState(false);
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const available = () => setManualLive(true);
    const ready = () => { setLoading(false); setManualLive(false); };
    window.addEventListener("aero:live-available", available);
    window.addEventListener("aero:scene-ready", ready);
    window.addEventListener("aero:scene-unavailable", ready);
    return () => { window.removeEventListener("aero:live-available",available); window.removeEventListener("aero:scene-ready",ready); window.removeEventListener("aero:scene-unavailable",ready); };
  }, []);
  const reduce = useMotionPreference();
  const { scrollYProgress } = useScroll({target:ref, offset:["start start","end start"]});
  const lift = useTransform(scrollYProgress,[0,1],[0,-32]);
  const scale = useTransform(scrollYProgress,[0,0.95],[1,0.982]);
  const filter = useTransform(scrollYProgress,[0,0.85],["blur(0px)","blur(1.8px)"]);
  return <section id="home" ref={ref} className="hero" aria-labelledby="hero-title">
    <div className="hero-inner">
      <motion.article className="hero-plaque aero-glass" style={reduce || paused ? {} : { y:lift, scale, filter }}>
        <motion.div initial={reduce ? false : {y:8}} animate={{y:0}} transition={{duration:0.66}}>
          <div className="hero-topline"><span className="role-badge"><i aria-hidden="true" /> Open to roles</span>
          <span className="hero-gleams" aria-hidden="true"><Sparkle size={21}/><Sparkle size={9}/></span></div>
          <h1 className="heading-solid" id="hero-title">Hi, I’m {profile["[YOUR FIRST NAME]"]}.<em>{profile["[YOUR ROLE]"]}.</em></h1>
          <p className="hero-intro">{profile["[YOUR BIO]"]}</p>
          <div className="hero-actions">
            <a className="glossy-btn blue-btn" href="#work"><BriefcaseBusiness size={17}/><span className="work-label">View my work</span><span className="short-work-label">My work</span></a>
            <a className="glossy-btn green-btn" href="#about"><UserRound size={16}/>About me</a>
            <a className="glossy-btn white-btn" href="#contact"><Mail size={16}/>Contact</a>
          </div>
          <div className="hero-stats">
            {stats.map(({ value,label,Icon,href }) => <a className="hero-stat" key={label} href={href}><div className="stat-top"><strong>{value}</strong><Icon size={19} strokeWidth={1.65}/></div><span>{label}</span></a>)}
          </div>
        </motion.div>
      </motion.article>
    </div>
    <div className="hero-bottom">
      <span className="folio-mark"><span/>Personal portfolio</span>
      <a className="scroll-cue" href="#about"><span className="scroll-icon"><Mouse size={16}/></span>Scroll to explore<ChevronDown size={12}/></a>
      {manualLive && !reduce ? <button className="scene-control" type="button" disabled={loading} onClick={() => {
        setLoading(true); window.dispatchEvent(new Event("aero:enable-live"));
      }}><Orbit size={16}/>{loading ? "Starting 3D…" : "Enable live 3D"}</button> : <button className="scene-control" disabled={!!reduce} type="button" onClick={toggleMotion} aria-label={paused ? "Play scene animation" : "Pause scene animation"} aria-pressed={paused}>
        <Orbit size={15} aria-hidden="true"/><span>{reduce ? "Still scene" : "Scene motion"}</span><i/>{paused ? <Play size={13}/> : <Pause size={13}/>}
      </button>}
    </div>
  </section>;
}

function Footer() {
  return <footer className="footer"><div className="footer-inner">
    <div className="footer-brand"><OrbBrand footer/><span>© 2026 {profile["[YOUR NAME]"]}</span></div>
    <span className="footer-stack"><Aperture size={15}/>Built with Next.js &amp; Three.js</span>
    <nav className="footer-nav" aria-label="Footer navigation"><a href="#about">About</a><a href="#work">Work</a><a href="#contact">Contact</a></nav>
    <a className="back-up" href="#home" aria-label="Back to top" title="Back to top"><ArrowUpToLine size={17}/></a>
  </div></footer>;
}

export default function Portfolio() {
  const [active, setActive] = useState("home");
  const [twilight, setTwilight] = useState(false);
  const [manualPause, setPause] = useState(false);
  const reduced = useMotionPreference();
  const paused = manualPause || !!reduced;
  const { scrollYProgress } = useScroll();
  useEffect(() => {
    const remembered = localStorage.getItem("aero-theme") === "twilight";
    const frame = requestAnimationFrame(() => setTwilight(remembered));
    return () => cancelAnimationFrame(frame);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("twilight", twilight);
  },[twilight]);
  useEffect(() => {
    document.documentElement.dataset.paused = String(paused);
    window.dispatchEvent(new CustomEvent("aero:motion",{detail:paused}));
  },[paused]);
  useEffect(() => {
    const sections = pages.map(p=>document.getElementById(p.toLowerCase())).filter((el): el is HTMLElement=>!!el);
    let frame = 0;
    function read() {
      frame = 0;
      const current = sections.findLast(section => section.getBoundingClientRect().top <= window.innerHeight * 0.38);
      setActive(current?.id ?? "home");
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(read); }
    read(); window.addEventListener("scroll", schedule, {passive:true}); window.addEventListener("resize", schedule);
    return () => {window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);cancelAnimationFrame(frame);};
  },[]);
  function changeTheme() {
    setTwilight(!twilight);
    localStorage.setItem("aero-theme", twilight ? "daylight" : "twilight");
  }
  return <MotionConfig reducedMotion={paused ? "always":"user"}>
    <a className="skip-link" href="#main-content">Skip to content</a>
    <motion.div className="scroll-progress" style={{ scaleX:scrollYProgress }} />
    <div className="scene-backdrop"><HeroScene /></div>
    <Navigation active={active} twilight={twilight} toggle={changeTheme}/>
    <main id="main-content">
      <Hero paused={paused} toggleMotion={()=>setPause(!manualPause)}/>
      <div className="content-sections" style={{"--section-start":"#e0f5fa"} as CSSProperties}>
        <AboutSkills/><Projects/><Contact/>
      </div>
    </main>
    <div className="footer-boundary"><Footer/></div><Cursor/>
  </MotionConfig>;
}
