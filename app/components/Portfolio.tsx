"use client";

import { useMotionPreference } from "./useMotionPreference";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { MotionConfig, motion, useMotionValue, useScroll, useSpring, useTransform } from "framer-motion";
import { Aperture, ArrowUpToLine, BriefcaseBusiness, ChevronDown, Code2, FolderOpen, Layers3, Mail, Moon, Mouse, Box, FileDown, Sparkle, Sun } from "lucide-react";
import profile from "../profile.json";
import ModelView from "./ModelView";
import AboutSkills from "./AboutSkills";
import Projects, { projectCount } from "./Projects";
import { categories, skills } from "./toolkit";
import Contact from "./Contact";

const pages = ["Home", "Work", "About", "Skills", "Contact"];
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

function Hero() {
  const ref = useRef<HTMLElement>(null);
  const [live,setLive] = useState(false);
  const reduce = useMotionPreference();
  const { scrollYProgress } = useScroll({target:ref, offset:["start start","end start"]});
  const lift = useTransform(scrollYProgress,[0,1],[0,-32]);
  const scale = useTransform(scrollYProgress,[0,0.95],[1,0.982]);
  const filter = useTransform(scrollYProgress,[0,0.85],["blur(0px)","blur(1.8px)"]);
  return <section id="home" ref={ref} className="hero" aria-labelledby="hero-title">
    <div className={"biki-stage"+(live?" live":"")}>{live && <div className="portrait-stage"><ModelView name="portrait" label="Biki Kalita in a sculptural glass portrait frame" portrait/></div>}</div>
    <div className="hero-inner">
      <motion.article className="hero-plaque aero-glass" style={reduce ? {} : { y:lift, scale, filter }}>
        <motion.div initial={reduce ? false : {y:8}} animate={{y:0}} transition={{duration:0.66}}>
          <div className="hero-topline"><span className="role-badge"><i aria-hidden="true" /> Open to roles</span>
          <span className="hero-gleams" aria-hidden="true"><Sparkle size={21}/><Sparkle size={9}/></span></div>
          <h1 className="heading-solid" id="hero-title">{profile["[YOUR NAME]"]}<em>{profile["[YOUR ROLE]"]}.</em></h1>
          <p className="hero-intro">{profile["[YOUR BIO]"]}</p>
          <div className="hero-actions">
            <button className="glossy-btn blue-btn" aria-haspopup="dialog" onClick={()=>window.dispatchEvent(new Event("portfolio:inspect"))}><Box size={16}/>Explore in 3D</button>
            <a className="glossy-btn green-btn" href="#work"><BriefcaseBusiness size={16}/>Projects</a>
            <a className="glossy-btn white-btn" href="/Biki-Kalita-Resume.pdf" download><FileDown size={16}/>Résumé</a>
          </div>
          <div className="hero-stats">
            {stats.map(({ value,label,Icon,href }) => <a className="hero-stat" key={label} href={href}><div className="stat-top"><strong>{value}</strong><Icon size={19} strokeWidth={1.65}/></div><span>{label}</span></a>)}
          </div>
        </motion.div>
      </motion.article>
    </div>
    <div className="hero-bottom">
      <span className="folio-mark"><span/>AI research &amp; computer vision</span>
      <a className="scroll-cue" href="#work"><span className="scroll-icon"><Mouse size={16}/></span>Scroll to projects<ChevronDown size={12}/></a>
      <button className="scene-control" type="button" onClick={()=>setLive(!live)} aria-pressed={live}><Box size={15}/>{live?"Close 3D portrait":"View 3D portrait"}</button>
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

  const reduced = useMotionPreference();
  const paused = !!reduced;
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

    <Navigation active={active} twilight={twilight} toggle={changeTheme}/>
    <main id="main-content">
      <Hero/>
      <div className="content-sections" style={{"--section-start":"#e0f5fa"} as CSSProperties}>
        <Projects/><AboutSkills/><Contact/>
      </div>
    </main>
    <div className="footer-boundary"><Footer/></div><Cursor/>
  </MotionConfig>;
}
