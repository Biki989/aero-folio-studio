"use client";

import { useMotionPreference } from "./useMotionPreference";

import { useRef, useState, type FormEvent } from "react";
import { motion } from "framer-motion";
import { BriefcaseBusiness, Check, CheckCheck, Download, Github, Linkedin, Mail, MapPin, Send } from "lucide-react";
import "./Contact.css";

const contact = {
  email: "[YOUR EMAIL]",
  location: "[YOUR LOCATION]",
  availability: "Open to roles",
  github: "[YOUR GITHUB URL]",
  linkedin: "[YOUR LINKEDIN URL]",
};
const profiles = [
  { name: "GitHub", target: contact.github, Icon: Github },
  { name: "LinkedIn", target: contact.linkedin, Icon: Linkedin },
];
const projectTypes = ["ML project", "Open role", "Collaboration", "Other"];
type Inquiry = { name: string; email: string; projectType: string; message: string };

export default function Contact() {
  const reducedMotion = useMotionPreference();
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null);
  const [inquiry, setInquiry] = useState<Inquiry | null>(null);
  const firstField = useRef<HTMLInputElement>(null);
  const profile = profiles.find(({ name }) => name === selectedProfile);

  function prepareInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const name = String(fields.get("name") || "").trim();
    const message = String(fields.get("message") || "").trim();
    const invalid = !name ? "name" : !message ? "message" : null;
    if (invalid) {
      const field = event.currentTarget.elements.namedItem(invalid);
      if (field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement) {
        field.setCustomValidity(invalid === "name" ? "Enter your name." : "Add a message about your project.");
        field.reportValidity();
      }
      return;
    }
    setInquiry({
      name,
      email: String(fields.get("email") || "").trim(),
      projectType: String(fields.get("type") || projectTypes[0]),
      message,
    });
  }

  function downloadBrief() {
    if (!inquiry) return;
    const content = [inquiry.projectType, "", inquiry.name, inquiry.email, "", inquiry.message].join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "project-inquiry.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <section id="contact" className="contact-section section-shell" aria-labelledby="contact-heading">
      <motion.div
        initial={reducedMotion ? false : { y: 14 }}
        whileInView={{ y: 0 }}
        transition={{ duration: reducedMotion ? 0 : 0.5 }}
        viewport={{ once: true }}
      >
        <div className="contact-intro">
          <span className="contact-kicker"><Mail size={14} aria-hidden="true" /> Contact</span>
          <h2 id="contact-heading" className="heading-solid">Let’s build <em>intelligent systems.</em></h2>
          <p>Have a project in mind or a role to share? Tell me what you’re working on.</p>
        </div>
        <div className="contact-columns">
          <article className="contact-info aero-glass">
            <h3>Get in touch</h3>
            <dl className="contact-details">
              <div>
                <dt><Mail aria-hidden="true" /><span>Email</span></dt>
                <dd>{contact.email.startsWith("[") ? contact.email : <a href={`mailto:${contact.email}`}>{contact.email}</a>}</dd>
              </div>
              <div>
                <dt><MapPin aria-hidden="true" /><span>Location</span></dt>
                <dd>{contact.location}</dd>
              </div>
              <div>
                <dt><BriefcaseBusiness aria-hidden="true" /><span>Availability</span></dt>
                <dd>{contact.availability}</dd>
              </div>
            </dl>
            <div className="contact-profiles">
              <span>Find me online</span>
              <div className="contact-icons">
                {profiles.map(({ name, target, Icon }) => /^https?:\/\//i.test(target)
                  ? <a key={name} href={target} aria-label={name}><Icon aria-hidden="true" size={19} /></a>
                  : <button key={name} type="button" aria-label={`Show ${name} profile`} aria-expanded={selectedProfile === name}
                      aria-controls="contact-profile-details" onClick={() => setSelectedProfile(selectedProfile === name ? null : name)}>
                      <Icon aria-hidden="true" size={19} />
                    </button>
                )}
              </div>
              <div id="contact-profile-details" role="status">
                {profile && <p>{profile.name} profile <strong>{profile.target}</strong></p>}
              </div>
            </div>
          </article>
          <div className="contact-form-panel aero-glass">
            <form className="contact-form" hidden={!!inquiry} onSubmit={prepareInquiry}>
              <h3>Start a conversation</h3>
              <div className="contact-input-row">
                <label>Your name
                  <input ref={firstField} name="name" autoComplete="name" placeholder="Full name" required maxLength={120}
                    onInput={event => event.currentTarget.setCustomValidity("")} />
                </label>
                <label>Email address
                  <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required maxLength={254} />
                </label>
              </div>
              <fieldset>
                <legend>What’s on your mind?</legend>
                <div className="contact-radio-options">
                  {projectTypes.map((projectType, i) => (
                    <label key={projectType} className="contact-radio">
                      <input type="radio" name="type" value={projectType} defaultChecked={i === 0} />
                      <span><Check size={13} aria-hidden="true" />{projectType}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <label>Your message
                <textarea name="message" placeholder="A little about your idea…" rows={4} required maxLength={6000}
                  onInput={event => event.currentTarget.setCustomValidity("")} />
              </label>
              <div className="contact-submit-row">
                <button type="submit" className="contact-submit"><Send aria-hidden="true" size={16} />Prepare inquiry</button>
                <span>Creates a downloadable brief.</span>
              </div>
            </form>
            {inquiry && (
              <div className="contact-success">
                <span className="contact-success-mark"><CheckCheck size={30} aria-hidden="true" /></span>
                <h3 tabIndex={-1} ref={element => element?.focus({ preventScroll: true })}>Your inquiry is ready.</h3>
                <p>Your details are ready to download and share.</p>
                <div className="contact-success-actions">
                  <button type="button" className="contact-submit" onClick={downloadBrief}><Download size={16} aria-hidden="true" />Download brief</button>
                  <button type="button" className="contact-edit" onClick={() => {
                    setInquiry(null);
                    requestAnimationFrame(() => firstField.current?.focus({ preventScroll: true }));
                  }}>Edit inquiry</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
