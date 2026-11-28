"use client";

import { useMotionPreference } from "./useMotionPreference";

import ModelView from "./ModelView";
import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { Activity, AudioLines, Braces, CircleDot, Database, Box, GitBranch, Layers3, ScanLine } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "./ProjectDialog";
import "./Projects.css";

type Project = {
  key: string;
  title: string;
  category: string;
  summary: string;
  metric: string;
  stack: string[];
  cover: string;
  alt: string;
  noteTitle: string;
  note: string;
  pipeline: [string, string, string];
  repo: string;
  caption: string;
};

const projects: Project[] = [
  {
    "key": "mri",
    "title": "Brain MRI & Explainable AI",
    "category": "Medical imaging",
    "summary": "I trained a PyTorch pipeline to classify lower-grade gliomas and outline them on MRI slices.",
    "metric": "Grad-CAM",
    "stack": [
      "PyTorch",
      "MONAI",
      "OpenCV"
    ],
    "cover": "mri",
    "alt": "Brain MRI & Explainable AI 3D miniature",
    "repo": "https://github.com/Biki989/MRI-Brain-Tumour-Detection",
    "pipeline": [
      "MRI slices",
      "Ensemble inference",
      "Masks & heatmaps"
    ],
    "caption": "Grad-CAM output from the project repository.",
    "noteTitle": "Splitting the scans by patient",
    "note": "I kept slices from each patient in the same dataset split. Alongside the predicted tumour mask, I plotted a Grad-CAM heatmap to see where the classifier was looking."
  },
  {
    "key": "food",
    "title": "Food Detection & Nutrient Analysis",
    "category": "Applied AI",
    "summary": "Give the app a meal photo or describe the dish in a few words. It estimates nutrients and flags possible allergens.",
    "metric": "Image + text",
    "stack": [
      "Python",
      "Generative AI",
      "Web app"
    ],
    "cover": "food",
    "alt": "Food Detection & Nutrient Analysis 3D miniature",
    "repo": "https://github.com/Biki989/Food_Detection",
    "pipeline": [
      "Meal input",
      "Food analysis",
      "Nutrient summary"
    ],
    "caption": "Illustrative food photography referenced by the application.",
    "noteTitle": "Two ways to enter a meal",
    "note": "A photo and a written description go through the same food identification step. The app groups the estimates by meal and lists any ingredients that may be allergens."
  },
  {
    "key": "attendance",
    "title": "QR & Face Attendance",
    "category": "Computer vision",
    "summary": "A QR pass and a face check record attendance. The face check runs in the browser.",
    "metric": "Dual authentication",
    "stack": [
      "face-api.js",
      "JavaScript",
      "Docker"
    ],
    "cover": "attendance",
    "alt": "QR & Face Attendance 3D miniature",
    "repo": "https://github.com/Biki989/QR-Attendance",
    "pipeline": [
      "QR pass",
      "Face check",
      "Attendance record"
    ],
    "caption": "Application screenshot from the attendance repository.",
    "noteTitle": "Checking who holds the pass",
    "note": "The QR code identifies the registered user. The browser checks their face before recording attendance. An administrator can then review check-ins and manage registrations."
  },
  {
    "key": "freight",
    "title": "Invoice Flagging & Freight Prediction",
    "category": "Logistics ML",
    "summary": "A Flask dashboard estimates freight charges and flags invoices that need a second look.",
    "metric": "Regression + classification",
    "stack": [
      "Python",
      "scikit-learn",
      "Flask"
    ],
    "cover": "freight",
    "alt": "Invoice Flagging & Freight Prediction 3D miniature",
    "repo": "https://github.com/Biki989/Invoice_flagging_prediction",
    "pipeline": [
      "Invoice fields",
      "Model & rules",
      "Review decision"
    ],
    "caption": "Analysis plot from the freight project notebook.",
    "noteTitle": "Checking the invoice twice",
    "note": "I compared regression models for the freight estimate. A random forest flags unusual invoices, and separate rules catch impossible field values."
  }
];

const particles = [
  { left: "8%", size: 11, delay: "-1s" },
  { left: "25%", size: 5, delay: "-6s" },
  { left: "63%", size: 7, delay: "-4s" },
  { left: "84%", size: 15, delay: "-8s" },
  { left: "93%", size: 6, delay: "-3s" },
];

function ProjectCover({ project }: { project: Project }) {
  return (
    <div className={`aw-cover aw-tone-${project.key}`}>
      <div className="aw-contours" aria-hidden="true" />
      <span className="aw-object-shadow" aria-hidden="true" />
      <Image className="aw-sculpture" src={`/work/${project.cover}.webp`} width={540} height={416} sizes="(max-width: 720px) 90vw, 44vw" alt={project.alt} unoptimized />
      <div className="aw-bubbles" aria-hidden="true">
        {particles.map(({left, size, delay}) => <i key={left} style={{left, width: size, height: size, animationDelay: delay}} />)}
      </div>
      <span className="aw-metric" title={project.metric}><Activity size={13} aria-hidden="true" />{project.metric}</span>
    </div>
  );
}

function ProjectGallery({ project }: { project: Project }) {
  const [view, setView] = useState(0);
  const names = ["3D model", "Pipeline", "Reference"];

  return (
    <div className="aw-gallery">
      <div className="aw-gallery-heading">
        <h3>Project views</h3>
        <div className="aw-view-switch" role="group" aria-label="Gallery view">
          {names.map((name, i) => <button key={name} type="button" aria-pressed={view === i} onClick={() => setView(i)}>{name}</button>)}
        </div>
      </div>
      <div className="aw-gallery-view" aria-live="polite">
        {view === 0 && <ModelView name={project.key} label={project.alt}/>}
        {view === 1 && <div className={`aw-pipeline aw-tone-${project.key}`}>
          {project.pipeline.map((label, i) => {
            const Icon = [Database, GitBranch, Layers3][i];
            return <div className="aw-pipeline-node" key={label}><span><Icon size={23} strokeWidth={1.5} aria-hidden="true" /></span><strong>{label}</strong></div>;
          })}
        </div>}
        {view === 2 && <figure className="project-reference"><Image src={`/work/${project.key}-reference.webp`} width={760} height={420} alt={project.caption}/><figcaption>{project.caption}</figcaption></figure>}
      </div>
    </div>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
  const [open,setOpen] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const inspect = (event: Event) => {
      const key = event instanceof CustomEvent ? event.detail : projects[0].key;
      if (key !== project.key) return;
      opener.current = document.activeElement as HTMLElement;
      setOpen(true);
    };
    window.addEventListener("portfolio:inspect",inspect);
    return () => window.removeEventListener("portfolio:inspect",inspect);
  },[project.key]);
  const reduce = useMotionPreference();
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const rotateX = useSpring(rx, { stiffness: 160, damping: 27 });
  const rotateY = useSpring(ry, { stiffness: 160, damping: 27 });
  const Icon = [Braces, ScanLine, AudioLines, CircleDot][index];
  const layout = index === 0 ? "featured" : index === 1 ? "portrait" : "compact";

  function tilt(event: PointerEvent<HTMLElement>) {
    if (reduce || event.pointerType !== "mouse") return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--light-x", (event.clientX - box.left) + "px");
    event.currentTarget.style.setProperty("--light-y", (event.clientY - box.top) + "px");
    rx.set(((event.clientY - box.top) / box.height - .5) * -6);
    ry.set(((event.clientX - box.left) / box.width - .5) * 6);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <motion.article className={`aw-card aw-card--${layout} aero-glass`} onPointerMove={tilt} onPointerLeave={() => { rx.set(0); ry.set(0); }}
        style={{ rotateX, rotateY, transformPerspective: 1400 }}
        initial={false} whileInView={reduce ? undefined : { y: [26, 0], opacity: [.65, 1] }} viewport={{ once: true, amount: .15 }} transition={{ duration: .55 }}>
        <ProjectCover project={project} />
        <div className="aw-card-body">
          <span className="aw-category"><Icon size={14} strokeWidth={1.7} aria-hidden="true" />{project.category}</span>
          <h3>{project.title}</h3>
          <p>{project.summary}</p>
          <ul className="aw-tags" aria-label="Project technologies">{project.stack.map(tag => <li key={tag}>{tag}</li>)}</ul>
          <DialogTrigger asChild><button data-aw-trigger onClick={event=>{opener.current=event.currentTarget;}} type="button" className="aw-study-btn" aria-label={`Explore 3D case study for ${project.title}`}><Box size={15} aria-hidden="true" />Explore in 3D</button></DialogTrigger>
        </div>
      </motion.article>
      <DialogContent onCloseAutoFocus={event=>{if(opener.current){event.preventDefault();opener.current.focus({preventScroll:true});opener.current=null;}}}>
        <div className="aw-dialog-head">
          <span className="aw-category"><Icon size={14} aria-hidden="true" />{project.category}</span>
          <DialogTitle>{project.title}</DialogTitle>
          <DialogDescription>{project.summary}</DialogDescription>
        </div>
        <ProjectGallery project={project} />
        <div className="aw-details">
          <section><h3>{project.noteTitle}</h3><p>{project.note}</p></section>
          <section><h3>Tools</h3><ul className="aw-tags">{project.stack.map(tag => <li key={tag}>{tag}</li>)}</ul></section>
        </div>
        <div className="case-links"><a href={project.repo} target="_blank" rel="noopener noreferrer">GitHub repository</a>{project.key==="freight" && <a href="https://invoice-flagging.vercel.app/" target="_blank" rel="noopener noreferrer">Live application</a>}</div>
      </DialogContent>
    </Dialog>
  );
}

export default function Projects() {
  function moveFocus(event: KeyboardEvent<HTMLDivElement>) {
    const keyDirections: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 };
    const direction = keyDirections[event.key];
    if (!direction) return;
    const buttons = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>("[data-aw-trigger]"));
    const current = buttons.indexOf(event.target as HTMLButtonElement);
    if (current < 0) return;
    event.preventDefault();
    buttons[(current + direction + buttons.length) % buttons.length].focus();
  }

  return (
    <section id="work" className="aw-work" aria-labelledby="aw-work-title">
      <div className="section-shell">
        <header className="aw-heading"><h2 id="aw-work-title" className="heading-solid">Selected <em>work</em></h2></header>
        <div className="aw-grid" onKeyDown={moveFocus}>{projects.map((project, index) => <ProjectCard key={project.key} project={project} index={index} />)}</div>
      </div>
    </section>
  );
}
