import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ChevronRight, Undo2 } from "lucide-react";
import type { Project } from "@/lib/data";
import { PROJECTS, pad2 } from "@/lib/data";
import ImageGallery from "./ImageGallery";

const dimensions = [
  ["01", "Gender", "Generic pronouns, gendered job titles and coded wording.", "chairman", "chairperson"],
  ["02", "Age", "Age proxies and requirements that can exclude people at different career stages.", "young and energetic", "motivated professional"],
  ["03", "Disability", "Ableist or stigmatizing terms, and exclusionary requirements.", "wheelchair bound", "wheelchair user"],
  ["04", "Culture", "Wording tied to nationality, cultural assumptions or othering.", "native English speaker", "proficient in English"],
  ["05", "Tone", "Potentially blaming, harsh or exclusionary communication.", "you failed to provide", "this is still pending"],
  ["06", "Accessibility", "Readability and structural signals, including image alternatives and heading order.", "skipped H1 → H3", "use sequential headings"],
  ["07", "Over-qualification", "Unnecessarily restrictive job requirements that may discourage qualified applicants.", "all 15 skills mandatory", "core skills + nice-to-haves"],
];

const workflow = ["Write", "Detect", "Understand", "Review", "Apply or dismiss", "Undo", "Learn"];

const systems = [
  ["Frontend", "React 19 · TypeScript · Vite · Tailwind CSS", "Editor, context controls, highlights, issue review and writing settings."],
  ["Local analysis", "Rule matcher · biasRules · non-text checks", "Immediate browser-side pattern matching, document checks and early feedback."],
  ["Backend & AI", "Node.js · Express · Gemini API", "Context-aware prompts, structured model output, normalisation and fallback behavior."],
  ["Account & sync", "Firebase Authentication · Cloud Firestore", "Account identity, saved analysis metadata, allowlists, preferences and issue feedback."],
];

export function FairSpellHero({ project }: { project: Project }) {
  return (
    <header className="fairspell-hero">
      <div className="fairspell-hero-copy">
        <p className="label fairspell-kicker">AI / INCLUSIVE LANGUAGE / ACCESSIBILITY</p>
        <h1>FairSpell</h1>
        <p className="fairspell-tagline">Words matter.<br /><em>Make every word count.</em></p>
        <p className="fairspell-intro">Language shapes how people are represented, addressed and included. FairSpell explores how technology can help writers recognise potentially exclusionary wording without taking away their freedom to choose.</p>
        <a className="story-external-link label" href={project.links?.[0]?.href} target="_blank" rel="noopener noreferrer">GitHub repository <ArrowUpRight size={14} aria-hidden="true" /></a>
      </div>
      <figure className="fairspell-hero-shot">
        <Image src={project.coverImage?.src ?? "/Fairspell.png"} alt={project.coverImage?.alt ?? "FairSpell writing editor and analysis panel"} width={1318} height={684} priority sizes="(max-width: 760px) 100vw, 58vw" />
        <figcaption className="label">The writing workspace · editor, highlighted language and analysis panel</figcaption>
      </figure>
      <dl className="fairspell-meta">
        <div><dt className="label">PRODUCT</dt><dd>FairSpell</dd></div>
        <div><dt className="label">DOMAIN</dt><dd>Inclusive language</dd></div>
        <div><dt className="label">PLATFORM</dt><dd>Web application</dd></div>
        <div><dt className="label">AI</dt><dd>Google Gemini</dd></div>
        <div><dt className="label">BACKEND</dt><dd>Express · Firebase</dd></div>
      </dl>
    </header>
  );
}

export function CategoryOverview() {
  return (
    <div className="fairspell-dimensions">
      {dimensions.map(([number, title, detail, from, to]) => (
        <article key={number}>
          <span className="label">{number}</span>
          <h3>{title}</h3>
          <p>{detail}</p>
          <div className="fairspell-example"><s>{from}</s><ChevronRight size={13} aria-hidden="true" /><strong>{to}</strong></div>
        </article>
      ))}
      <p className="fairspell-category-note">These are seven editorial lenses described in the feature guide. In the implementation, findings are normalised into six internal categories; accessibility checks and over-qualification signals map into those shared categories. Examples are prompts for review, not universal replacements.</p>
    </div>
  );
}

export function ContextShowcase() {
  return (
    <div className="fairspell-context-workspace" role="group" aria-label="Illustration of the context and audience choices implemented in FairSpell">
      <div className="fairspell-context-top"><span className="label">ANALYSIS SETTINGS</span><span>General Context · External Public</span></div>
      <div className="fairspell-choice-group">
        <span className="label">CONTENT CONTEXT</span>
        <div><span className="is-selected">General <span className="label">Selected</span></span><span>Job Post</span><span>Academic</span></div>
      </div>
      <div className="fairspell-choice-group">
        <span className="label">TARGET AUDIENCE CALIBRATION</span>
        <div><span>Internal Team</span><span className="is-selected">External Public <span className="label">Selected</span></span><span>Global Audience</span></div>
      </div>
      <p>These are the context and audience options found in <code>ContextSelector.tsx</code>. This editorial illustration is based on the component—not a separate app screenshot.</p>
    </div>
  );
}

export function HybridAnalysis() {
  const stages = [
    ["01", "Writer", "Writes or edits a draft"],
    ["02", "React editor", "Updates text and view"],
    ["03", "Local matcher", "Rules run in browser"],
    ["04", "Highlight", "Potential matches appear"],
    ["05", "Gemini request", "Debounced ~700 ms"],
    ["06", "Normalise", "Merge and reconcile findings"],
    ["07", "Analysis panel", "Score, context and issue cards"],
    ["08", "Writer decides", "Review, apply or dismiss"],
  ];
  return (
    <div className="fairspell-engine">
      <div className="fairspell-engine-lanes"><span>IMMEDIATE · BROWSER</span><span>CONTEXTUAL · EXTERNAL AI</span><span>REVIEW · WRITER</span></div>
      <ol>{stages.map(([number, title, detail]) => <li key={number}><span className="label">{number}</span><strong>{title}</strong><p>{detail}</p></li>)}</ol>
      <div className="fairspell-engine-notes">
        <p><strong>Local rules</strong><br /><code>src/utils/ruleMatcher.ts</code> applies the configured patterns and non-text checks without waiting for a provider request. Known patterns are consistent; incomplete context can still create false positives.</p>
        <p><strong>Gemini analysis</strong><br /><code>useHybridAnalysis</code> sends a debounced request through the app’s Express service. Gemini can consider surrounding text, selected context, audience and language hints. It needs a configured API key and service availability.</p>
      </div>
      <p className="fairspell-privacy-inline">The editor’s local rules do not make the complete analysis local: Gemini contextual review sends the submitted text to the configured external AI provider.</p>
    </div>
  );
}

export function IssueExplanation() {
  return (
    <article className="fairspell-issue">
      <div className="fairspell-issue-head"><span className="fairspell-severity">! &nbsp; WARNING</span><span className="fairspell-category">AGE</span><span className="fairspell-confidence">MEDIUM CONFIDENCE</span></div>
      <div className="fairspell-issue-pair"><div><span className="label">POTENTIAL CONCERN</span><s>“young and energetic”</s></div><ChevronRight aria-hidden="true" /><div><span className="label">CONSIDER</span><strong>“motivated professional”</strong></div></div>
      <p className="label">WHY THIS WAS FLAGGED</p>
      <p>Age-coded wording in a job post may suggest a preference that is unrelated to the role. Consider describing the actual skills or working conditions instead.</p>
      <div className="fairspell-issue-foot"><span>Contextual recommendation · review against your intent.</span><button type="button" tabIndex={-1}>Replace phrase</button></div>
      <p className="fairspell-issue-caption">A visual explanation of the fields surfaced by IssueCard—not a captured issue card or a claim that this exact wording was returned in the supplied screenshot.</p>
    </article>
  );
}

export function UserControlWorkflow() {
  return <div className="fairspell-workflow">{workflow.map((step, index) => <div key={step}><span className="label">{String(index + 1).padStart(2, "0")}</span><strong>{step}</strong>{index < workflow.length - 1 && <ChevronRight aria-hidden="true" />}</div>)}</div>;
}

export function TechnicalArchitecture() {
  return <div className="fairspell-systems">{systems.map(([title, stack, role]) => <article key={title}><span className="label">{title}</span><h3>{stack}</h3><p>{role}</p></article>)}</div>;
}

export default function FairSpellStory({ project }: { project: Project }) {
  const previous = PROJECTS[(project.number + PROJECTS.length - 2) % PROJECTS.length];
  const next = PROJECTS[project.number % PROJECTS.length];
  const gallery = project.gallery ?? [];

  return (
    <main className="editorial-story fairspell-story">
      <nav className="story-nav" aria-label="Project story navigation">
        <Link className="story-back label" href="/#index"><ArrowLeft size={14} aria-hidden="true" /> Back to projects</Link>
        <Link className="story-index label" href="/#top">Avanthika K S</Link>
        <span className="label story-counter">PROJECT / {pad2(project.number)}</span>
      </nav>

      <FairSpellHero project={project} />

      <section className="fairspell-section fairspell-problem">
        <p className="label fairspell-kicker">01 / THE PROBLEM</p>
        <div><h2>Not every word affects everyone in the same way.</h2><p>Writing is more than choosing grammatically correct words. The language we use can carry assumptions about gender, age, disability, culture and identity.</p><p>These assumptions often appear in everyday communication, job descriptions, policies and professional writing. Identifying potentially exclusionary wording is not always straightforward: a phrase that is inappropriate in one context may be perfectly reasonable in another.</p><p>I wanted to explore a tool that could help writers notice these patterns, understand why they may matter and make more informed choices.</p><blockquote>An inclusive writing tool should explain, not simply correct.</blockquote><p className="fairspell-caveat">FairSpell offers potential concerns and alternatives. It does not decide whether someone’s language is objectively good or bad.</p></div>
      </section>

      <section className="fairspell-idea">
        <p className="label fairspell-kicker">02 / THE IDEA</p>
        <div className="fairspell-idea-heading"><h2>From finding mistakes<br /><em>to understanding language.</em></h2><p>Traditional spellcheckers focus on spelling, grammar and punctuation. FairSpell explores context, representation, potential bias, accessibility, tone and alternative wording.</p></div>
        <div className="fairspell-compare"><div><span className="label">TRADITIONAL SPELLCHECK</span><strong>Incorrect word</strong><ChevronRight aria-hidden="true" /><strong>Correction</strong></div><div><span className="label">FAIRSPELL</span><strong>Potential issue</strong><ChevronRight aria-hidden="true" /><strong>Context</strong><ChevronRight aria-hidden="true" /><strong>Explanation</strong><ChevronRight aria-hidden="true" /><strong>Alternative</strong><ChevronRight aria-hidden="true" /><strong>User decision</strong></div></div>
        <p className="fairspell-principle">The tool makes suggestions.<br /><em>The writer makes the decision.</em></p>
      </section>

      <section className="fairspell-section fairspell-categories">
        <p className="label fairspell-kicker">03 / SEVEN DIMENSIONS OF INCLUSIVITY</p>
        <div><h2>Language has more than one dimension.</h2><p>FairSpell’s feature guide describes seven lenses. The code currently maps findings into six internal category values, so the presentation names that distinction rather than implying seven one-to-one implementation buckets.</p><CategoryOverview /></div>
      </section>

      <section className="fairspell-context-section">
        <p className="label fairspell-kicker">04 / CONTEXT CHANGES EVERYTHING</p>
        <div><h2>The same words.<br /><em>Different situations.</em></h2><p>A professional job post has different expectations from an academic passage or general communication. Context shapes the system prompt and what the analysis should pay attention to.</p><p>Audience calibration adds another lens: internal team, external public or global audience. These settings influence how the server frames its review; they cannot tell the system every writer’s intent.</p><ContextShowcase /></div>
      </section>

      <section className="fairspell-engine-section">
        <p className="label fairspell-kicker">05 / THE HYBRID ANALYSIS ENGINE</p>
        <div><h2>Instant checks.<br /><em>Deeper context.</em></h2><p>Two approaches contribute different kinds of feedback. Local matching can surface known patterns while typing; Gemini is asked to interpret ambiguous phrasing in context.</p><HybridAnalysis /></div>
      </section>

      <section className="fairspell-writing">
        <p className="label fairspell-kicker">06 / THE WRITING EXPERIENCE</p>
        <div><h2>See the language<br /><em>while you write.</em></h2><p><code>EditorArea</code> keeps text editable while <code>RealTimeHighlight</code> maps reported ranges to inline marks. Selecting or focusing a mark can connect it to an issue; its explanation and suggested alternative are close to the phrase, so feedback is available without leaving the draft.</p>
          <figure className="fairspell-writing-shot"><Image src="/Fairspell.png" alt="The FairSpell writing editor with a sentence in the draft and an adjacent analysis panel." width={1318} height={684} sizes="(max-width: 760px) 100vw, 78vw" /><figcaption className="label">A real application screenshot · the editor and analysis panel are the centre of the experience.</figcaption></figure>
        </div>
      </section>

      <section className="fairspell-issue-section">
        <p className="label fairspell-kicker">07 / EXPLANATIONS, NOT JUST WARNINGS</p>
        <div><h2>Understand why a phrase<br /><em>was flagged.</em></h2><p>Issue cards can show the original phrase, suggested wording, category, severity, confidence and explanation. Confidence is a review cue: high is used for more explicit patterns, medium for coded wording, and low for ambiguous or context-dependent cases.</p><p>When the contextual review disagrees with a local rule, the issue can carry a visible “Rule vs. AI Context Note.” Disagreement is surfaced—not silently hidden or treated as proof that either side is always right.</p><IssueExplanation /></div>
      </section>

      <section className="fairspell-control">
        <p className="label fairspell-kicker">08 / THE WRITER STAYS IN CONTROL</p>
        <div><h2>Suggestions should never<br /><em>take away your voice.</em></h2><p>Recommendations are not automatically applied. Review a phrase, consider its explanation, then replace it, ignore the instance, add a term to a personal allowlist or apply several recommendations deliberately. Text edits have an undo path.</p><UserControlWorkflow /><div className="fairspell-action-notes"><span><Check size={15} aria-hidden="true" /> Apply one or apply all</span><span><Undo2 size={15} aria-hidden="true" /> Undo an edit</span><span><span aria-hidden="true">＋</span> Keep a personal allowlist</span></div></div>
      </section>

      <section className="fairspell-structure">
        <p className="label fairspell-kicker">09 / BEYOND INDIVIDUAL WORDS</p>
        <div><h2>Inclusivity lives in<br /><em>the structure, too.</em></h2><p><code>InclusiveScore</code> and the insights view include document-level signals: Flesch–Kincaid reading grade, average sentence length and requirement-bullet count. <code>nonTextInclusivity</code> checks for missing or uninformative image alt text and skipped heading levels.</p><div className="fairspell-metrics"><div><span className="label">READABILITY</span><strong>Reading grade</strong><small>Flesch–Kincaid</small></div><div><span className="label">SENTENCES</span><strong>Average length</strong><small>Words per sentence</small></div><div><span className="label">STRUCTURE</span><strong>Alt text · headings</strong><small>Selected markup checks</small></div></div><p className="fairspell-caveat">These checks are limited signals. Passing them does not certify that a document is fully accessible.</p><div className="fairspell-score-note"><strong>A score is not a verdict.</strong><p>The score is calculated from the number and severity of findings. It can help compare a draft with its own later revision, but it cannot measure a document’s true inclusivity or quality.</p></div></div>
      </section>

      <section className="fairspell-accessibility">
        <p className="label fairspell-kicker">10 / ACCESSIBILITY IN THE TOOL</p>
        <div><h2>An inclusive tool should<br /><em>be accessible itself.</em></h2><p>The README documents WCAG 2.1 AA as a target. In the code, settings expose light and dark themes, default and dyslexia-legibility font modes (including OpenDyslexic and Atkinson Hyperlegible stacks), and three text-size choices.</p><ul><li>Keyboard-operable controls and visible focus styles.</li><li>Polite live announcements for changing analysis summaries.</li><li>Severity labels combine text and symbols rather than relying on colour alone.</li><li>Reduced-motion preferences are considered in the application styles.</li></ul><p className="fairspell-caveat">These are implemented accessibility affordances and a stated target—not formal certification or an independently verified conformance score.</p></div>
      </section>

      <section className="fairspell-privacy">
        <p className="label fairspell-kicker">11 / PRIVACY &amp; TRUST</p>
        <div><h2>Your writing<br /><em>should remain yours.</em></h2><p>The app’s documented data model separates raw draft text from saved account history: analysis snapshots contain metadata such as counts, score, category distribution and text length, not the document itself. Allowlists and preferences can be synchronised to Firestore.</p><div className="fairspell-privacy-grid"><article><span className="label">BROWSER</span><h3>Draft editing</h3><p>Draft text is held in app state for the active writing experience. The browser extension’s content script runs local rules against editable fields.</p></article><article><span className="label">EXTERNAL PROVIDER</span><h3>Gemini context review</h3><p>When the app sends a contextual analysis request, text is sent through the Express backend to the configured Gemini API. This is not an all-local analysis flow.</p></article><article><span className="label">FIRESTORE</span><h3>Metadata &amp; settings</h3><p>Configured account sync stores analysis metadata, allowlists and preferences. Issue feedback can also be written to a feedback queue.</p></article></div><p className="fairspell-caveat">This describes the intended code path, not a blanket privacy guarantee. Firebase/Gemini configuration, provider handling and deployment settings still matter.</p></div>
      </section>

      <section className="fairspell-extension">
        <p className="label fairspell-kicker">12 / WHEREVER YOU WRITE</p>
        <div><h2>A lighter check<br /><em>inside the browser.</em></h2><p>The repository includes a content script for textareas and contenteditable fields, with selectors for Gmail compose and LinkedIn editors. It uses local rules for in-page highlighting rather than sending page text for Gemini analysis.</p><div className="fairspell-extension-note"><span className="label">EXTENSION CONTENT SCRIPT</span><strong>Editable field → local pattern check → inline indicator</strong><p>The source includes this capability. I found no evidence in the project files that it is published in a browser store.</p></div></div>
      </section>

      <section className="fairspell-api">
        <p className="label fairspell-kicker">13 / THE PUBLIC API</p>
        <div><h2>Designed to extend<br /><em>beyond the editor.</em></h2><p>The Express service documents a versioned headless route for integrations. Authentication uses an <code>x-api-key</code> header; the documented rate limit is 60 requests per minute.</p><div className="fairspell-api-example"><div><span className="label">REQUEST</span><code>POST /api/v1/analyze</code><code>x-api-key: [configured key]</code><pre>{`{
  "text": "Draft text to review",
  "context": "job",
  "audience": "external"
}`}</pre></div><ChevronRight aria-hidden="true" /><div><span className="label">STRUCTURED RESPONSE</span><pre>{`{
  "issues": [{
    "originalTerm": "...",
    "replacement": "...",
    "category": "...",
    "confidence": "medium",
    "explanation": "..."
  }],
  "meta": { "source": "gemini" }
}`}</pre></div></div><p className="fairspell-caveat">The example is schematic and uses no credential. API authentication and rate limiting are implementation details, not a claim that an endpoint is currently deployed or publicly available.</p></div>
      </section>

      <section className="fairspell-technical">
        <p className="label fairspell-kicker">14 / TECHNICAL IMPLEMENTATION</p>
        <div><h2>How FairSpell<br /><em>is put together.</em></h2><p>The client keeps the writing loop responsive; the service adds provider-backed context; Firebase supports account-scoped preferences and metadata history.</p><TechnicalArchitecture /></div>
      </section>

      <section className="fairspell-tradeoffs">
        <p className="label fairspell-kicker">15 / CHALLENGES &amp; TRADE-OFFS</p>
        <div><h2>Language is complicated.<br /><em>The system should admit it.</em></h2><div className="fairspell-tradeoff-list"><p><strong>False positives.</strong> A pattern can match words used appropriately in a specific sentence. Pronoun checks try to distinguish generic roles from named people, but rules still need context.</p><p><strong>Two analyses can disagree.</strong> Local rules are consistent and narrow; Gemini can be contextual but variable. Normalisation and disagreement notes make the mismatch reviewable.</p><p><strong>Latency versus depth.</strong> Immediate matching and a debounced network request serve different needs. Provider availability and configuration affect the contextual layer.</p><p><strong>Suggestions can oversimplify.</strong> A substitute may not preserve a writer’s meaning or community preference. The writer’s original text stays in their control.</p><p><strong>Scoring is reductive by design.</strong> A count-based score is easy to display, but it must not stand in for a judgement about a person or document.</p></div><p className="fairspell-caveat">Both rule-based matching and AI analysis can make mistakes. FairSpell is a writing-support tool, not an objective judge of every phrase.</p></div>
      </section>

      <section className="fairspell-reflection">
        <p className="label fairspell-kicker">16 / LEARNING &amp; REFLECTION</p>
        <div><h2>Thinking differently<br /><em>about the words we use.</em></h2><p>Working on FairSpell made me think about language as part of interface design.</p><p>A writing tool does more than display text and suggest corrections. It also influences how people communicate and how they understand the words they choose.</p><p>One of the interesting engineering challenges was combining immediate rule-based feedback with AI-assisted contextual analysis. I also explored how to present recommendations without making the experience feel judgmental or taking control away from the writer.</p><p>The project helped me understand that inclusive design is not only about how an interface looks. It also includes the language, assumptions and decisions built into the product itself.</p></div>
      </section>

      {gallery.length > 0 && <section className="fairspell-gallery"><div><p className="label fairspell-kicker">A CLOSER LOOK AT FAIRSPELL</p><h2>The writing workspace,<br /><em>up close.</em></h2><p>The writing workspace brings the editor, highlighted language and analysis together in one view.</p><ImageGallery images={gallery} title="FairSpell" /></div></section>}

      <footer className="fairspell-closing">
        <p className="label fairspell-kicker">BETTER LANGUAGE STARTS WITH BETTER AWARENESS</p>
        <h2>Thoughtful words.<br /><em>Human choices.</em></h2>
        <p>FairSpell explores how technology can help people become more thoughtful about the language they use, while keeping the final choice in their hands.</p>
        <a className="story-external-link label" href={project.links?.[0]?.href} target="_blank" rel="noopener noreferrer">GitHub repository <ArrowUpRight size={14} aria-hidden="true" /></a>
        <nav className="koode-pagination fairspell-pagination" aria-label="Browse project stories">
          <Link href={`/projects/${previous.slug}`}><span className="label"><ArrowLeft size={13} aria-hidden="true" /> Previous project</span><strong>{previous.title}</strong></Link>
          <Link className="label" href="/#index">Back to projects</Link>
          <Link href={`/projects/${next.slug}`}><span className="label">Next project <ArrowRight size={13} aria-hidden="true" /></span><strong>{next.title}</strong></Link>
        </nav>
      </footer>
    </main>
  );
}
