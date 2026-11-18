"use client";

import { useMotionPreference } from "./useMotionPreference";

import { useState, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { Activity, AudioLines, Braces, CircleDot, Database, FileText, GitBranch, Layers3, Radar, ScanLine, Sparkles } from "lucide-react";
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
  problem: string;
  approach: string;
  result: string;
  pipeline: [string, string, string];
  evaluation: [string, string];
};

// Illustrative content. Replace these records with your own projects and verified results.
const projects: Project[] = [
  {
    key: "atlas", title: "Atlas Search", category: "Language AI",
    summary: "A semantic search concept for finding the right passage in a library of technical documents.",
    metric: "Recall@k", stack: ["Python", "Sentence Transformers", "FAISS"],
    cover: "atlas", alt: "A blue glass sphere encasing an interconnected network of polished nodes.",
    problem: "How can a reader find relevant documentation when their question uses different words from the source?",
    approach: "Split documents into passages, embed each passage, and retrieve nearby vectors. Preserve source references so readers can inspect the original context.",
    result: "[Add measured recall@k and compare it with a keyword-search baseline on the same query set.]",
    pipeline: ["Source passages", "Text embeddings", "Ranked matches"],
    evaluation: ["Retrieval quality", "Compare top-k matches against a hand-labeled set of relevant passages."],
  },
  {
    key: "prism", title: "Prism Vision", category: "Computer vision",
    summary: "A visual inspection concept that draws attention to surface defects on manufactured parts.",
    metric: "Precision", stack: ["PyTorch", "OpenCV", "ONNX"],
    cover: "prism", alt: "A spring-green optical sphere with a nested lens and metallic focus marks.",
    problem: "Small defects can be difficult to spot across thousands of inspection images with changing lighting.",
    approach: "Standardize lighting, train a patch-level visual classifier, and overlay the model’s suspected regions for a human reviewer.",
    result: "[Add precision and recall on held-out production batches, along with representative failure cases.]",
    pipeline: ["Inspection image", "Patch classifier", "Review overlay"],
    evaluation: ["Defect precision", "Inspect false positives and missed defects across distinct production batches."],
  },
  {
    key: "signal", title: "Signal Current", category: "Audio intelligence",
    summary: "An audio tagging concept for organizing field recordings by the sounds they contain.",
    metric: "Macro F1", stack: ["librosa", "PyTorch", "FastAPI"],
    cover: "signal", alt: "A transparent turquoise orb filled with a ribbon of waveforms.",
    problem: "Unlabeled recordings can contain several overlapping sounds, making large audio collections hard to browse.",
    approach: "Convert clips to log-mel spectrograms, predict overlapping sound tags, and expose timestamped suggestions for a reviewer.",
    result: "[Add per-class F1 and macro F1 from a location-disjoint evaluation split.]",
    pipeline: ["Audio windows", "Spectrograms", "Sound tags"],
    evaluation: ["Balanced tagging", "Measure macro F1 to give rare sounds the same weight as common ones."],
  },
  {
    key: "orbit", title: "Orbit Monitor", category: "MLOps",
    summary: "A monitoring concept that helps a team recognize changes in its model’s incoming data.",
    metric: "Alert latency", stack: ["Evidently", "Python", "DuckDB"],
    cover: "orbit", alt: "A clear blue sphere with three fine metal orbits around an azure core.",
    problem: "Changes in live input data can go unnoticed between model releases.",
    approach: "Track feature distributions against a reference window, group related changes, and surface them together with example records for investigation.",
    result: "[Add alert latency and false-alert counts from a replay of known distribution changes.]",
    pipeline: ["Input events", "Drift checks", "Review alerts"],
    evaluation: ["Detection delay", "Replay timestamped shifts and measure the time from each shift to its first alert."],
  },
];

const particles = [
  { left: "8%", size: 11, delay: "-1s" },
  { left: "25%", size: 5, delay: "-6s" },
  { left: "63%", size: 7, delay: "-4s" },
  { left: "84%", size: 15, delay: "-8s" },
  { left: "93%", size: 6, delay: "-3s" },
];

function ProjectCover({ project, featured = false }: { project: Project; featured?: boolean }) {
  return (
    <div className={`aw-cover aw-tone-${project.key}`}>
      <div className="aw-contours" aria-hidden="true" />
      <span className="aw-object-shadow" aria-hidden="true" />
      <Image className="aw-sculpture" src={`/work/${project.cover}.webp`} width={540} height={416} sizes="(max-width: 720px) 90vw, 44vw" alt={project.alt} unoptimized />
      <div className="aw-bubbles" aria-hidden="true">
        {particles.map(({left, size, delay}) => <i key={left} style={{left, width: size, height: size, animationDelay: delay}} />)}
      </div>
      {featured && <span className="aw-featured"><Sparkles size={13} aria-hidden="true" />Featured project</span>}
      <span className="aw-metric" title={`Evaluation metric: ${project.metric}`}><Activity size={13} aria-hidden="true" />{project.metric}</span>
    </div>
  );
}

function ProjectGallery({ project }: { project: Project }) {
  const [view, setView] = useState(0);
  const names = ["Concept", "Pipeline", "Evaluation"];

  return (
    <div className="aw-gallery">
      <div className="aw-gallery-heading">
        <h3>Gallery</h3>
        <div className="aw-view-switch" role="group" aria-label="Gallery view">
          {names.map((name, i) => <button key={name} type="button" aria-pressed={view === i} onClick={() => setView(i)}>{name}</button>)}
        </div>
      </div>
      <div className="aw-gallery-view" aria-live="polite">
        {view === 0 && <ProjectCover project={project} />}
        {view === 1 && <div className={`aw-pipeline aw-tone-${project.key}`}>
          {project.pipeline.map((label, i) => {
            const Icon = [Database, GitBranch, Layers3][i];
            return <div className="aw-pipeline-node" key={label}><span><Icon size={23} strokeWidth={1.5} aria-hidden="true" /></span><strong>{label}</strong></div>;
          })}
        </div>}
        {view === 2 && <div className={`aw-evaluation aw-tone-${project.key}`}><Radar size={38} strokeWidth={1.4} aria-hidden="true" /><div><h4>{project.evaluation[0]}</h4><p>{project.evaluation[1]}</p></div></div>}
      </div>
    </div>
  );
}

function ProjectCard({ project, index }: { project: Project; index: number }) {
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
    rx.set(((event.clientY - box.top) / box.height - .5) * -4);
    ry.set(((event.clientX - box.left) / box.width - .5) * 4);
  }

  return (
    <Dialog>
      <motion.article className={`aw-card aw-card--${layout} aero-glass`} onPointerMove={tilt} onPointerLeave={() => { rx.set(0); ry.set(0); }}
        style={{ rotateX, rotateY, transformPerspective: 1400 }}
        initial={false} whileInView={reduce ? undefined : { y: [8, 0], opacity: [.94, 1] }} viewport={{ once: true, amount: .15 }} transition={{ duration: .55 }}>
        <ProjectCover project={project} featured={!index} />
        <div className="aw-card-body">
          <span className="aw-category"><Icon size={14} strokeWidth={1.7} aria-hidden="true" />{project.category}</span>
          <h3>{project.title}</h3>
          <p>{project.summary}</p>
          <ul className="aw-tags" aria-label="Project technologies">{project.stack.map(tag => <li key={tag}>{tag}</li>)}</ul>
          <DialogTrigger asChild><button data-aw-trigger type="button" className="aw-study-btn" aria-label={`View case study for ${project.title}`}><FileText size={15} aria-hidden="true" />View case study</button></DialogTrigger>
        </div>
      </motion.article>
      <DialogContent>
        <div className="aw-dialog-head">
          <span className="aw-category"><Icon size={14} aria-hidden="true" />{project.category}</span>
          <DialogTitle>{project.title}</DialogTitle>
          <DialogDescription>{project.summary}</DialogDescription>
        </div>
        <div className="aw-details">
          <section><h3>Problem</h3><p>{project.problem}</p></section>
          <section><h3>Approach</h3><p>{project.approach}</p></section>
          <section><h3>Stack</h3><ul className="aw-tags">{project.stack.map(tag => <li key={tag}>{tag}</li>)}</ul></section>
          <section><h3>Results</h3><p className="aw-placeholder">{project.result}</p></section>
        </div>
        <ProjectGallery project={project} />
      </DialogContent>
    </Dialog>
  );
}

export const projectCount = projects.length;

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
        <header className="aw-heading"><h2 id="aw-work-title" className="heading-solid">Selected <em>work.</em></h2>
          <p>Four case-study templates exploring search, vision, audio, and model monitoring.</p></header>
        <div className="aw-grid" onKeyDown={moveFocus}>{projects.map((project, index) => <ProjectCard key={project.key} project={project} index={index} />)}</div>
      </div>
    </section>
  );
}
