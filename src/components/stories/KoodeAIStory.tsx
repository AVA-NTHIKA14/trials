import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data";
import { PROJECTS, pad2 } from "@/lib/data";
import { KOODE_ACCESSIBILITY_PRINCIPLES, KOODE_BUILD_DETAILS, KOODE_EXPERIENCES, KOODE_LIMITATIONS, KOODE_UI_LANGUAGES } from "@/lib/koodeStory";
import ImageGallery from "./ImageGallery";

const experiences = KOODE_EXPERIENCES;
const accessibilityPrinciples = KOODE_ACCESSIBILITY_PRINCIPLES;
const buildDetails = KOODE_BUILD_DETAILS;
const supportedUiLanguages = KOODE_UI_LANGUAGES;
const limitations = KOODE_LIMITATIONS;

function KoodeArchitecture() {
  return (
    <div className="koode-architecture">
      <div className="koode-arch-lanes">
        <span className="label">BROWSER · INTERACTION + LOCAL DATA</span>
        <span className="label">FASTAPI · REQUESTS + VALIDATION</span>
        <span className="label">SERVICE PROVIDERS</span>
      </div>
      <ol className="koode-arch-flow" aria-label="Koode AI voice and reminder request architecture">
        <li className="koode-arch-browser"><span className="label">01 · YOU</span><strong>Speak or type</strong><p>Choose Malayalam or English and describe the request.</p></li>
        <li className="koode-arch-browser"><span className="label">02 · REACT</span><strong>Record · review</strong><p>MediaRecorder captures audio; transcript can be reviewed and edited.</p></li>
        <li className="koode-arch-backend"><span className="label">03 · SPEECH ROUTE</span><strong>FastAPI</strong><p>Accepts multipart audio and handles service errors.</p></li>
        <li className="koode-arch-cloud"><span className="label">04 · CLOUD SPEECH</span><strong>Sarvam AI · Saaras v4</strong><p>Transcribes the recording to text; requires a configured key and network.</p></li>
        <li className="koode-arch-backend"><span className="label">05 · ASSISTANT ROUTE</span><strong>FastAPI · prompt</strong><p>Sends the text and language to the configured reasoning service.</p></li>
        <li className="koode-arch-local"><span className="label">06 · OLLAMA HOST</span><strong>Gemma 2 · 2B</strong><p>Interprets intent or returns a clarification in structured JSON.</p></li>
        <li className="koode-arch-backend"><span className="label">07 · PYDANTIC</span><strong>Validate response</strong><p>Backend shapes the response and reminder fields.</p></li>
        <li className="koode-arch-browser"><span className="label">08 · CONFIRM</span><strong>Review · then save</strong><p>The person confirms before a reminder is written to LocalStorage.</p></li>
      </ol>
      <p className="koode-architecture-caption">Speech recognition is a cloud step. Gemma runs on the Ollama host configured for the backend—not necessarily on the older adult’s phone or computer.</p>
    </div>
  );
}

export default function KoodeAIStory({ project }: { project: Project }) {
  const previous = PROJECTS[(project.number + PROJECTS.length - 2) % PROJECTS.length];
  const next = PROJECTS[project.number % PROJECTS.length];
  const gallery = project.gallery ?? [];

  return (
    <main className="editorial-story koode-story">
      <nav className="story-nav" aria-label="Project story navigation">
        <Link className="story-back label" href="/#index"><ArrowLeft size={14} aria-hidden="true" /> Back to projects</Link>
        <Link className="story-index label" href="/#top">Avanthika K S</Link>
        <span className="label story-counter">PROJECT / {pad2(project.number)}</span>
      </nav>

      <header className="koode-hero">
        <div className="koode-hero-copy">
          <p className="label koode-kicker">Open-source AI / Accessibility / Hacktoberfest 2026</p>
          <h1>Koode AI <span lang="ml">കൂടെ AI</span></h1>
          <p className="koode-hero-tagline">Always by your side.<br /><em>Technology that feels easier to live with.</em></p>
          <p className="koode-hero-intro">An exploration of how voice-first interaction, accessible design and open-weight AI can make everyday digital experiences more approachable for older adults.</p>
          <div className="koode-challenge-line">
            <span className="label">DEV OPEN-SOURCE AI CHALLENGE</span>
            <span>Week 3 · Slow and Steady</span>
            <span>Focus · Best Use of Gemma</span>
          </div>
        </div>
        <figure className="koode-hero-image">
          <Image
            src={project.coverImage?.src ?? ""}
            alt={project.coverImage?.alt ?? ""}
            fill
            priority
            sizes="(max-width: 760px) 100vw, 85vw"
          />
          <figcaption className="label">A real dashboard crop from the project article · one of the available Koode AI screens</figcaption>
        </figure>
        <dl className="koode-meta">
          <div><dt className="label">PROJECT</dt><dd>Koode AI · കൂടെ AI</dd></div>
          <div><dt className="label">DESIGN INTENT</dt><dd>Older-adult accessibility</dd></div>
          <div><dt className="label">FRONTEND</dt><dd>React · TypeScript · Vite</dd></div>
          <div><dt className="label">AI PIPELINE</dt><dd>Sarvam cloud STT · Gemma via Ollama</dd></div>
        </dl>
        <div className="koode-hero-links">
          {project.links?.map((link) => <a className="story-external-link label" href={link.href} key={link.href} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight size={14} aria-hidden="true" /></a>)}
        </div>
      </header>

      <section className="koode-origin">
        <p className="label koode-kicker">01 / The reason behind the idea</p>
        <div>
          <h2>Technology isn&apos;t always easy for everyone.</h2>
          <p>Many digital applications are designed around assumptions that not everyone shares. Small text, complicated navigation, multiple steps and unfamiliar interfaces can make simple tasks difficult for older adults.</p>
          <p>Remembering a routine, understanding an unfamiliar bank message or reaching family should not require navigating a maze of screens. I wanted to explore a different approach.</p>
          <blockquote>What if everyday technology could feel closer through familiar language, voice and simpler visual interactions?</blockquote>
          <p>Koode AI—<span lang="ml">കൂടെ</span>, “by your side”—is my attempt to explore that question. It is a prototype and design exploration, not the result of a clinical study or formal research with older adults.</p>
        </div>
      </section>

      <section className="koode-accessibility">
        <div className="koode-section-head">
          <p className="label koode-kicker">02 / Designing for older adults</p>
          <h2>Less complexity.<br /><em>More confidence.</em></h2>
          <p>Accessibility here is a design intention: make the important action easier to notice, read and complete. It is not a claim of certified WCAG AAA conformance.</p>
        </div>
        <div className="koode-principles">
          {accessibilityPrinciples.map(([title, body], i) => <article key={title}><span className="label">{String(i + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{body}</p></article>)}
        </div>
        <div className="koode-type-specimen" aria-label="Text size options: 18 pixels, 20 pixels and 22 pixels">
          <span className="label">TEXT SCALE IN THE APP</span>
          <span className="koode-type-18">A</span><span className="koode-type-20">A+</span><span className="koode-type-22">A++</span>
          <span className="koode-type-values">18px · 20px · 22px</span>
        </div>
      </section>

      <section className="koode-experience">
        <div className="koode-section-head">
          <p className="label koode-kicker">03 / The experience</p>
          <h2>Four everyday<br /><em>interactions.</em></h2>
          <p>Each one begins with a familiar task, not with the model.</p>
        </div>
        <div className="koode-experience-list">
          {experiences.map((item) => <article className="koode-experience-item" key={item.number}>
            <span className="label">{item.number}</span>
            <div><h3>{item.title}</h3><strong>{item.lead}</strong></div>
            <div><p>{item.body}</p><small>{item.note}</small></div>
          </article>)}
        </div>
      </section>

      <section className="koode-architecture-section">
        <div className="koode-section-head">
          <p className="label koode-kicker">04 / How Koode thinks</p>
          <h2>Voice in.<br /><em>Intent out.</em></h2>
          <p>The flow separates browser interaction, cloud speech recognition and local-model reasoning on the configured Ollama host.</p>
        </div>
        <KoodeArchitecture />
      </section>

      <section className="koode-intent">
        <div className="koode-section-head">
          <p className="label koode-kicker">05 / A small but important decision</p>
          <h2>Never guess when<br /><em>a detail matters.</em></h2>
          <p>For reminder intent, the model is prompted not to invent a missing date or time. The backend can turn an incomplete result into a clarification request; the UI then presents the response for the person to review.</p>
        </div>
        <div className="koode-intent-example">
          <p className="label">EXAMPLE REQUEST · DOCUMENTED IN THE PROJECT ARTICLE</p>
          <blockquote>“Remind me to take my pressure pill after dinner.”</blockquote>
          <div className="koode-intent-flow">
            {["Natural language", "Structured intent", "Check required details", "Ask if unclear", "Person confirms", "Save reminder"].map((step, i) => <div key={step}><span className="label">{String(i + 1).padStart(2, "0")}</span><strong>{step}</strong></div>)}
          </div>
          <p className="koode-intent-caveat">“After dinner” may not provide a precise time. The flow should ask rather than silently choose one. This reduces one kind of assumption; it does not make model output infallible.</p>
        </div>
      </section>

      <section className="koode-privacy">
        <div className="koode-section-head">
          <p className="label koode-kicker">06 / Privacy &amp; open-weight AI</p>
          <h2>Keep the distinction<br /><em>in view.</em></h2>
          <p>Open-weight reasoning is one part of the architecture—not a promise that every part of the product is local.</p>
        </div>
        <div className="koode-privacy-list">
          <article><span className="label">LOCAL · BROWSER</span><h3>Personal records</h3><p>Preferences, reminders and contacts are kept in the browser’s LocalStorage. This is local persistence, not a claim of encryption or secure storage against device access.</p></article>
          <article><span className="label">LOCAL · CONFIGURED HOST</span><h3>Gemma reasoning</h3><p>Gemma 2 runs through Ollama on the host configured for the backend. It is not necessarily running on the person’s phone or computer; that host needs to be available.</p></article>
          <article><span className="label">CLOUD · SARVAM AI</span><h3>Speech transcription</h3><p>Recorded audio is sent to Sarvam AI Saaras v4 for transcription. This requires network access and a backend API key. The interface says recording starts only after the user taps the microphone.</p></article>
        </div>
        <p className="koode-offline-note"><strong>Offline, within limits.</strong> Local reminder and contact workflows can use browser data and cached app resources. Speech transcription and AI requests still depend on their services; the service worker does not cache backend `/api/` calls.</p>
      </section>

      <section className="koode-building">
        <div className="koode-section-head">
          <p className="label koode-kicker">07 / Building the experience</p>
          <h2>More than connecting<br /><em>an AI model.</em></h2>
        </div>
        <div className="koode-build-list">
          {buildDetails.map(([title, body], i) => <article key={title}><span className="label">{String(i + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{body}</p></article>)}
        </div>
        <div className="koode-stack">
          <p className="label">THE PIECES, IN THEIR ROLES</p>
          <div><strong>Frontend</strong><span>React 18 · TypeScript · Vite · Tailwind CSS</span></div>
          <div><strong>Backend</strong><span>Python 3.13 · FastAPI · Pydantic v2 · HTTPX</span></div>
          <div><strong>Speech</strong><span>Sarvam AI · Saaras v4 · cloud transcription</span></div>
          <div><strong>Reasoning</strong><span>Google Gemma 2 · gemma2:2b · Ollama host</span></div>
          <div><strong>Browser APIs</strong><span>MediaRecorder · SpeechSynthesis · Vibration API</span></div>
          <div><strong>Persistence &amp; install</strong><span>LocalStorage · web manifest · service worker</span></div>
        </div>
      </section>

      <section className="koode-languages">
        <p className="label koode-kicker">08 / Designing across languages</p>
        <div>
          <h2>Familiar language<br /><em>makes technology feel closer.</em></h2>
          <p>Koode’s voice and assistant story starts with Malayalam and English: speak in a familiar language, review the transcript, then see a response in the selected language. The application’s interface translation selector contains ten languages, but translation availability is not the same as complete voice or AI support in each one.</p>
          <div className="koode-language-list">{supportedUiLanguages.map((language) => <span key={language}>{language}</span>)}</div>
        </div>
      </section>

      <section className="koode-testing">
        <div className="koode-section-head">
          <p className="label koode-kicker">09 / Testing &amp; validation</p>
          <h2>Checking more<br /><em>than whether it runs.</em></h2>
          <p>The repository README reports these checks; the source archive was not available locally for me to rerun its suites.</p>
        </div>
        <div className="koode-test-list">
          <div><strong>Frontend</strong><span>24 tests · 7 Vitest suites</span><p>Assistant confirmation and errors, dashboard and reminder interactions, contacts, explainer, speech API behavior, and language/settings.</p></div>
          <div><strong>Backend</strong><span>13 pytest tests</span><p>Assistant intent and clarification paths, explainer responses and rejection of empty input, and speech endpoint handling.</p></div>
          <div><strong>Provider integration</strong><span>Separate live integration script</span><p>The README documents a real-provider check for Sarvam and Ollama. That is distinct from the mocked unit tests and depends on service credentials and availability.</p></div>
        </div>
        <p className="koode-test-caveat">Passing software tests do not establish clinical safety, scam-detection reliability or usability with older adults.</p>
      </section>

      <section className="koode-limitations">
        <div className="koode-section-head">
          <p className="label koode-kicker">10 / Challenges &amp; limitations</p>
          <h2>What I had<br /><em>to think through.</em></h2>
          <p>These are implementation trade-offs and documented limits, not claims that each one was measured in a user study.</p>
        </div>
        <div className="koode-limitation-list">
          {limitations.map(([title, text]) => <div key={title}><strong>{title}</strong><p>{text}</p></div>)}
        </div>
      </section>

      <section className="koode-reflection">
        <p className="label koode-kicker">11 / What I learned</p>
        <h2>Building technology<br />that feels more human.</h2>
        <div>
          <p>Koode AI made me think differently about how we design digital experiences.</p>
          <p>I started thinking less about how many features an application could have and more about how easily someone could actually use them.</p>
          <p>Working with voice interaction, Malayalam speech recognition and open-weight AI introduced me to another side of application development. One decision I kept returning to was how to make AI responses more predictable through structured outputs, validation and confirmation instead of letting the model quietly fill in what it does not know.</p>
          <p>It reinforced something important for me: accessibility should shape a product from the beginning, not arrive as a setting added at the end.</p>
        </div>
      </section>

      {gallery.length > 0 && (
        <section className="koode-gallery" aria-labelledby="koode-gallery-title">
          <div className="koode-section-head">
            <p className="label koode-kicker">A product journal</p>
            <h2 id="koode-gallery-title">A closer look<br /><em>at Koode.</em></h2>
            <p>The interfaces, interactions and details behind the idea. Only one authentic application screenshot was present in the supplied workspace, so this gallery stays with that real frame rather than inventing the other screens.</p>
          </div>
          <ImageGallery images={gallery} title={project.title} />
        </section>
      )}

      <footer className="koode-closing">
        <p className="label koode-kicker">Always by your side · എന്നും കൂടെയുണ്ട്</p>
        <h2>Technology should feel<br /><em>like someone is there to help.</em></h2>
        <div className="koode-closing-links">
          {project.links?.map((link) => <a className="story-external-link label" href={link.href} key={link.href} target="_blank" rel="noopener noreferrer">{link.label}<ArrowUpRight size={14} aria-hidden="true" /></a>)}
        </div>
        <nav className="koode-pagination" aria-label="Browse project stories">
          <Link href={`/projects/${previous.slug}`}><span className="label"><ArrowLeft size={13} aria-hidden="true" /> Previous project</span><strong>{previous.title}</strong></Link>
          <Link className="label" href="/#index">Back to projects</Link>
          <Link href={`/projects/${next.slug}`}><span className="label">Next project <ArrowRight size={13} aria-hidden="true" /></span><strong>{next.title}</strong></Link>
        </nav>
      </footer>
    </main>
  );
}
