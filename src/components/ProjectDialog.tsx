"use client";

import { useEffect, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { PLATE_NAMES, PROJECTS, pad2, projectLabel } from "@/lib/data";
import PlateCanvas from "./PlateCanvas";

type Props = {
  project: number; // 1..16
  onClose: () => void;
  onChange: (project: number) => void;
  dialogRef: RefObject<HTMLDivElement | null>;
  firstPlateRef: RefObject<HTMLCanvasElement | null>;
  contentRef: RefObject<HTMLDivElement | null>;
};

export default function ProjectDialog({ project, onClose, onChange, dialogRef, firstPlateRef, contentRef }: Props) {
  const p = PROJECTS[project - 1];
  const next = (project % 16) + 1;
  const prev = ((project + 14) % 16) + 1;

  useEffect(() => {
    const el = dialogRef.current?.querySelector<HTMLButtonElement>("[data-back]");
    el?.focus();
  }, [dialogRef, project]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") { e.preventDefault(); onClose(); }
      else if (e.key === "ArrowRight") { e.preventDefault(); onChange(next); }
      else if (e.key === "ArrowLeft") { e.preventDefault(); onChange(prev); }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose, onChange, next, prev]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-title"
      data-ui
      data-lenis-prevent
      className="project-dialog"
    >
      <div className="project-bar">
        <div className="project-bar-left">
          <button type="button" className="win-close" data-back onClick={onClose} aria-label="Close project">
            <X size={12} strokeWidth={2} aria-hidden="true" />
          </button>
          <button type="button" className="text-btn project-bar-btn" data-back onClick={onClose}>
            <ArrowLeft size={13} strokeWidth={1.5} aria-hidden="true" />
            <span>Back to the atlas</span>
          </button>
        </div>
        <span className="label muted">{projectLabel(project)}</span>
        <button type="button" className="text-btn project-bar-btn" onClick={() => onChange(next)}>
          <span>Next project</span>
          <ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>

      <div ref={contentRef}>
        <div className="project-first grid-12">
          <div className="project-first-plate" data-anim="plate">
            <PlateCanvas ref={firstPlateRef} project={project} plate={0} width={960} paintRatio={1} className="project-plate-canvas" />
          </div>
          <div className="project-first-text">
            <p className="label muted" data-anim="text">{p.discipline} · {p.kind} · {p.year}</p>
            <h2 id="project-title" className="project-title" data-anim="text">{p.title}</h2>
            <p className="lede" data-anim="text">{p.lede}</p>
            <Link className="text-btn project-story-link" href={`/projects/${p.slug}`}>
              <span>Read the full story</span><ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
            </Link>
            <dl className="project-facts" data-anim="text">
              <div><dt className="label muted">Context</dt><dd>{p.client}</dd></div>
              <div><dt className="label muted">Scope</dt><dd>{p.scope.join(" · ")}</dd></div>
              <div><dt className="label muted">Role</dt><dd>{p.role}</dd></div>
            </dl>
          </div>
        </div>

        <div className="project-others grid-12">
          {[1, 2].map((i) => (
            <figure key={i} className={i === 1 ? "project-other-a" : "project-other-b"} data-anim="plate">
              <PlateCanvas project={project} plate={i} className="project-other-canvas" />
              <figcaption className="label muted">
                Plate {pad2(project)}.{i + 1} — {PLATE_NAMES[p.plates[i] ?? 0]}
              </figcaption>
            </figure>
          ))}
        </div>

        {p.gallery?.length ? (
          <section className="project-gallery" aria-label={`${p.title} image gallery`}>
            <div className="gallery-heading">
              <p className="label chapter-label">On the desk — {p.gallery.length} {p.gallery.length === 1 ? "moment" : "moments"}</p>
              <p className="gallery-intro">A few frames from the making of {p.title}.</p>
            </div>
            <div className="gallery-grid">
              {p.gallery.map((image) => (
                <figure className="gallery-item" key={image.src} data-anim="plate">
                  <Image
                    src={image.src}
                    alt={image.alt}
                    width={image.width}
                    height={image.height}
                    sizes="(max-width: 767px) 90vw, 60vw"
                  />
                  <figcaption className="label muted">{image.caption}</figcaption>
                </figure>
              ))}
            </div>
          </section>
        ) : null}

        {p.story ? (
          <article className="project-journal" aria-labelledby="journal-title">
            <header className="journal-header">
              <p className="label chapter-label">Build log — {projectLabel(project)}</p>
              <h3 id="journal-title" className="journal-title">How it came together.</h3>
              <p className="journal-intro">{p.story.intro}</p>
            </header>
            <div className="journal-sections">
              {p.story.sections.map((section, index) => (
                <section className="journal-section" key={section.title}>
                  <span className="label journal-index">{pad2(index + 1)}</span>
                  <div>
                    <h4>{section.title}</h4>
                    <p>{section.body}</p>
                  </div>
                </section>
              ))}
            </div>
          </article>
        ) : null}

        <section className="project-study" aria-label="Case study">
          <p className="label chapter-label" data-anim="text">Case file — {projectLabel(project)}</p>
          <div className="study-grid grid-12" data-anim="text">
            <div className="study-heading label muted">Problem</div>
            <p className="study-body">{p.problem}</p>
            <div className="study-heading label muted">Process &amp; contribution</div>
            <p className="study-body">{p.process}</p>
            <div className="study-heading label muted">Tools &amp; stack</div>
            <ul className="study-chips">
              {p.stack.map((tool) => <li key={tool} className="pill label">{tool}</li>)}
            </ul>
            <div className="study-heading label muted">Outcome</div>
            <p className="study-body">{p.outcome}</p>
            {p.next ? (
              <>
                <div className="study-heading label muted">Next considerations</div>
                <p className="study-body">{p.next}</p>
              </>
            ) : null}
            {p.links?.length ? (
              <>
                <div className="study-heading label muted">Project links</div>
                <div className="study-links">
                  {p.links.map((l) => (
                    <a key={l.href} className="text-btn" href={l.href} target="_blank" rel="noopener noreferrer">
                      <span>{l.label}</span><ArrowRight size={13} strokeWidth={1.5} aria-hidden="true" />
                    </a>
                  ))}
                </div>
              </>
            ) : null}
          </div>
        </section>

        <button type="button" className="project-next" onClick={() => onChange(next)}>
          <span className="label muted">Next — No. {pad2(next)}</span>
          <span className="project-next-title">{PROJECTS[next - 1].title}</span>
        </button>
      </div>
    </div>
  );
}
