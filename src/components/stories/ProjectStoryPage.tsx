import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data";
import { BRAND, PROJECTS, pad2, projectLabel } from "@/lib/data";
import PlateCanvas from "@/components/PlateCanvas";
import ImageGallery from "./ImageGallery";
import CareRingStory from "./CareRingStory";
import AdaptiveWiperStory from "./AdaptiveWiperStory";
import ElevatorStory from "./ElevatorStory";
import LSGTrackStory from "./LSGTrackStory";
import KoodeAIStory from "./KoodeAIStory";
import FairSpellStory from "./FairSpellStory";

export default function ProjectStoryPage({ project }: { project: Project }) {
  if (project.slug === "care-ring") return <CareRingStory project={project} />;
  if (project.slug === "adaptive-wiper") return <AdaptiveWiperStory project={project} />;
  if (project.slug === "elevator-control-system") return <ElevatorStory project={project} />;
  if (project.slug === "lsg-track") return <LSGTrackStory project={project} />;
  if (project.slug === "koode-ai") return <KoodeAIStory project={project} />;
  if (project.slug === "fairspell") return <FairSpellStory project={project} />;

  const previous = PROJECTS[(project.number + PROJECTS.length - 2) % PROJECTS.length];
  const next = PROJECTS[project.number % PROJECTS.length];
  const sections = project.story?.sections ?? [];
  const title = project.title?.trim() || "Untitled project";
  const heroMeta = [project.client, project.year].filter((value) => value?.trim()).join(" / ");
  const kicker = [project.kind, project.discipline, pad2(project.number)].filter(Boolean).join(" · ");
  const contribution = [project.role?.trim(), project.process?.trim()].filter(Boolean).join(". ");
  const stack = project.stack?.filter((tool) => tool.trim()) ?? [];

  return (
    <main className="editorial-story">
      <nav className="story-nav" aria-label="Project story navigation">
        <Link className="story-back label" href="/#work">
          <ArrowLeft size={14} aria-hidden="true" /> Back to the atlas
        </Link>
        <Link className="story-index label" href="/#index">All projects</Link>
        <span className="label story-counter">{projectLabel(project.number)}</span>
      </nav>

      <header className="story-hero">
        <div className="story-hero-image">
          {project.coverImage ? (
            <ViewTransition name={`project-cover-${project.slug}`} share="morph" default="none">
              <Image
                src={project.coverImage.src}
                alt={project.coverImage.alt}
                fill
                priority
                sizes="100vw"
                className="story-cover-image"
              />
            </ViewTransition>
          ) : (
            <PlateCanvas project={project.number} plate={0} className="story-cover-plate" />
          )}
          <div className="story-hero-shade" aria-hidden="true" />
          {heroMeta ? <div className="story-hero-caption label">{heroMeta}</div> : null}
        </div>
        <div className="story-title-wrap">
          {kicker ? <p className="label story-kicker">{kicker}</p> : null}
          <h1 className="story-title">{title}</h1>
          {project.lede?.trim() ? <p className="story-deck">{project.lede}</p> : null}
        </div>
      </header>

      <div className="story-body">
        {project.story?.intro ? (
          <section className="story-opening">
            <span className="label story-side-note">A project story<br />{project.year}</span>
            <div>
              <p className="story-opening-text">{project.story.intro}</p>
              <p className="story-credit">{project.role?.trim() ? `A note from ${BRAND} — ${project.role}.` : `A note from ${BRAND}.`}</p>
            </div>
          </section>
        ) : null}

        {sections.length > 0 ? <div className="story-narrative">
          {sections.map((section, index) => (
            <section className="story-chapter" key={section.title}>
              <span className="label story-chapter-number">{pad2(index + 1)}</span>
              <div className="story-chapter-copy">
                <h2>{section.title}</h2>
                <p>{section.body}</p>
              </div>
              {project.gallery?.[index] ? (
                <figure className={`story-inline-photo story-inline-photo-${index % 3}`}>
                  <Image
                    src={project.gallery[index].src}
                    alt={project.gallery[index].alt}
                    width={project.gallery[index].width}
                    height={project.gallery[index].height}
                    sizes="(max-width: 720px) 100vw, 60vw"
                    loading="lazy"
                  />
                  {project.gallery[index].caption ? <figcaption>{project.gallery[index].caption}</figcaption> : null}
                </figure>
              ) : null}
            </section>
          ))}
        </div> : null}
      </div>

      {project.gallery?.length ? (
        <section className="story-photo-journal" aria-labelledby="story-gallery-title">
          <div className="story-section-heading">
            <p className="label story-kicker">Photo journal · {project.gallery.length} frames</p>
            <h2 id="story-gallery-title">A few moments <em>along the way.</em></h2>
            <p>Small pieces of the room, the build, and the people who made this project happen.</p>
          </div>
          <ImageGallery images={project.gallery} title={project.title} />
        </section>
      ) : null}

      <section className="story-technical" aria-labelledby="story-tech-title">
        <div className="story-section-heading">
          <p className="label story-kicker">From experience to implementation</p>
          <h2 id="story-tech-title">The thing <em>we made.</em></h2>
        </div>
        <div className="story-tech-grid">
          <div className="story-tech-copy">
            {project.problem?.trim() ? <>
              <p className="label story-tech-label">The problem</p>
              <p>{project.problem}</p>
            </> : null}
            {contribution ? <>
              <p className="label story-tech-label">My contribution</p>
              <p>{contribution}</p>
            </> : null}
            {project.outcome?.trim() ? <>
              <p className="label story-tech-label">Outcome</p>
              <p>{project.outcome}</p>
            </> : null}
          </div>
          <aside className="story-tech-aside">
            {stack.length ? <>
              <p className="label story-tech-label">Tools &amp; materials</p>
              <ul>{stack.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            </> : null}
            {project.next ? (
              <>
                <p className="label story-tech-label">If I revisit it</p>
                <p>{project.next}</p>
              </>
            ) : null}
            {project.links?.length ? (
              <div className="story-project-links">
                {project.links.map((item) => (
                  <a className="story-external-link label" href={item.href} key={item.href} target="_blank" rel="noopener noreferrer">
                    {item.label} <ArrowUpRight size={14} aria-hidden="true" />
                  </a>
                ))}
              </div>
            ) : null}
          </aside>
        </div>
      </section>

      <nav className="story-next-prev" aria-label="Browse project stories">
        <Link href={`/projects/${previous.slug}`} className="story-nav-card story-nav-prev">
          <span className="label"><ArrowLeft size={13} aria-hidden="true" /> Previous story</span>
          <strong>{previous.title}</strong>
        </Link>
        <Link href="/#index" className="story-all-projects label">Back to projects</Link>
        <Link href={`/projects/${next.slug}`} className="story-nav-card story-nav-next">
          <span className="label">Next story <ArrowRight size={13} aria-hidden="true" /></span>
          <strong>{next.title}</strong>
        </Link>
      </nav>
    </main>
  );
}
