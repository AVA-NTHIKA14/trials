import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data";
import { PROJECTS, pad2 } from "@/lib/data";
import ImageGallery from "./ImageGallery";

const stakeholders = [
  ["Panchayat Secretary", "Overall monitoring and administrative decision support."],
  ["Section Clerk / Field Officer", "Registry work and K-SMART export imports."],
  ["Ward Member", "Local field reports and survey follow-up."],
  ["Health Inspector", "Inspection and compliance-related activity."],
];

const modules = [
  {
    number: "01",
    title: "Secretary dashboard",
    text: "A Panchayat overview with compliance and enterprise indicators, ward ranking, pending verification, revenue information and priority actions. These are product views over application data, not independently validated administrative statistics.",
  },
  {
    number: "02",
    title: "Enterprise & license registry",
    text: "A shared workspace for establishment and license records, with separate tabs, search and filtering to find the record being reviewed.",
  },
  {
    number: "03",
    title: "K-SMART data import",
    text: "Field Officer and Administrator workflows accept CSV and Excel exports. SheetJS reads the file; column heuristics, application-number deduplication and an import history support the update process. This is file-based import, not a live K-SMART API connection.",
  },
  {
    number: "04",
    title: "Field survey",
    text: "Ward Members can submit business details, location, photos and remarks for review. Local drafts are stored in browser storage and can be handed off as JSON; this is not full offline-first synchronisation.",
  },
  {
    number: "05",
    title: "Reports & renewals",
    text: "Executive and ward reporting supports CSV export and browser print / Save as PDF. Renewal workflows track upcoming and expired licenses; WhatsApp reminders open a user-controlled, pre-filled message link.",
  },
];

const technologies = [
  ["Interface", "React 19 · TypeScript · Vite · React Router · Tailwind CSS", "The application shell, routed screens, typed records and responsive UI."],
  ["Geography", "Leaflet · GeoJSON · OpenStreetMap · Kerala LSG boundaries", "Map tiles, establishment markers, ward polygons, choropleths and density overlays."],
  ["Data & identity", "Firebase Authentication · Cloud Firestore · Firebase Storage · LocalStorage", "Firebase enables account and shared operational data when configured; LocalStorage provides a browser-local demo dataset."],
  ["Workflows", "SheetJS · React Hook Form · Zod · Recharts", "Spreadsheet parsing, form handling and validation, and dashboard/report visualisations."],
  ["Language & quality", "i18next · Vitest · PWA tooling", "English/Malayalam localisation framework, automated unit tests and installable app-shell support."],
];

function SystemDiagram() {
  return (
    <figure className="lsg-architecture">
      <svg viewBox="0 0 1040 640" role="img" aria-labelledby="lsg-architecture-title lsg-architecture-desc">
        <title id="lsg-architecture-title">LSG Track data and application architecture</title>
        <desc id="lsg-architecture-desc">K-SMART data is exported to CSV or Excel, imported and parsed by LSG Track, then stored in configured Firestore or local browser demo storage. Application modules use that data for maps, dashboards, registry, field survey, reports and renewals.</desc>
        <defs>
          <marker id="lsg-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#4f8266" /></marker>
        </defs>
        <g className="lsg-arch-lines">
          <path d="M520 94V128M520 214V248M520 334V368" markerEnd="url(#lsg-arrow)" />
          <path d="M520 454V488M520 488H148V522M520 488H334V522M520 488H520V522M520 488H706V522M520 488H892V522" markerEnd="url(#lsg-arrow)" />
        </g>
        <g className="lsg-arch-node lsg-arch-source"><rect x="330" y="20" width="380" height="74" rx="3" /><text x="520" y="51">K-SMART</text><text className="lsg-arch-small" x="520" y="73">Official licensing and statutory system</text></g>
        <g className="lsg-arch-node"><rect x="330" y="128" width="380" height="86" rx="3" /><text x="520" y="163">CSV / Excel export</text><text className="lsg-arch-small" x="520" y="187">File-based import · not a live API sync</text></g>
        <g className="lsg-arch-node"><rect x="330" y="248" width="380" height="86" rx="3" /><text x="520" y="283">LSG Track import</text><text className="lsg-arch-small" x="520" y="307">SheetJS parsing · column matching · deduplication</text></g>
        <g className="lsg-arch-node lsg-arch-storage"><rect x="330" y="368" width="380" height="86" rx="3" /><text x="520" y="403">Application data layer</text><text className="lsg-arch-small" x="520" y="427">Configured Firestore · or local demo storage</text></g>
        <g className="lsg-arch-node lsg-arch-module"><rect x="58" y="522" width="180" height="82" rx="3" /><text x="148" y="557">GIS map</text><text className="lsg-arch-small" x="148" y="580">Layers · boundaries</text></g>
        <g className="lsg-arch-node lsg-arch-module"><rect x="244" y="522" width="180" height="82" rx="3" /><text x="334" y="557">Dashboard</text><text className="lsg-arch-small" x="334" y="580">Compliance overview</text></g>
        <g className="lsg-arch-node lsg-arch-module"><rect x="430" y="522" width="180" height="82" rx="3" /><text x="520" y="557">Registry</text><text className="lsg-arch-small" x="520" y="580">Establishments · licenses</text></g>
        <g className="lsg-arch-node lsg-arch-module"><rect x="616" y="522" width="180" height="82" rx="3" /><text x="706" y="557">Survey · reports</text><text className="lsg-arch-small" x="706" y="580">Review · export</text></g>
        <g className="lsg-arch-node lsg-arch-module"><rect x="802" y="522" width="180" height="82" rx="3" /><text x="892" y="557">Renewals</text><text className="lsg-arch-small" x="892" y="580">Reminder links</text></g>
      </svg>
      <figcaption className="label">Data flow shown at a product level. Authentication still requires Firebase configuration; browser demo records do not sync across devices or users.</figcaption>
    </figure>
  );
}

export default function LSGTrackStory({ project }: { project: Project }) {
  const previous = PROJECTS[(project.number + PROJECTS.length - 2) % PROJECTS.length];
  const next = PROJECTS[project.number % PROJECTS.length];
  const gallery = project.gallery ?? [];

  return (
    <main className="editorial-story lsg-story">
      <nav className="story-nav" aria-label="Project story navigation">
        <Link className="story-back label" href="/#index"><ArrowLeft size={14} aria-hidden="true" /> Back to projects</Link>
        <Link className="story-index label" href="/#top">Avanthika K S</Link>
        <span className="label story-counter">PROJECT / {pad2(project.number)}</span>
      </nav>

      <header className="lsg-hero">
        <div className="lsg-hero-heading">
          <p className="label lsg-kicker">Civic tech / GIS / Full-stack development</p>
          <h1>LSG Track</h1>
          <p className="lsg-hero-tagline">Making local governance more spatially aware.</p>
          <p className="lsg-hero-intro">An attempt to make Panchayat licensing data easier to understand, explore and act upon through geographic information systems.</p>
        </div>
        <figure className="lsg-hero-visual">
          <Image
            src="/LSG%20Track/Demo.png"
            alt="LSG Track GIS dashboard screenshot showing satellite map tiles, a highlighted Panchayat boundary, search and map controls, and a Panchayat compliance panel."
            fill
            priority
            sizes="(max-width: 760px) 100vw, 92vw"
          />
          <figcaption className="label">The available product presentation · GIS map and responsive interface</figcaption>
        </figure>
        <dl className="lsg-meta">
          <div><dt className="label">PROJECT</dt><dd>LSG Track</dd></div>
          <div><dt className="label">DOMAIN</dt><dd>Civic technology · GIS</dd></div>
          <div><dt className="label">PLATFORM</dt><dd>Web application</dd></div>
          <div><dt className="label">TEAM</dt><dd>Avanthika K S · Sredha Manoj</dd></div>
          <div><dt className="label">INSTITUTION</dt><dd>Government Engineering College Palakkad</dd></div>
        </dl>
      </header>

      <section className="lsg-problem" aria-labelledby="lsg-problem-title">
        <p className="label lsg-kicker">01 / The problem</p>
        <div className="lsg-problem-main">
          <h2 id="lsg-problem-title">The problem wasn&apos;t the data.<br /><em>It was the visibility.</em></h2>
          <p>Kerala&apos;s local self-government institutions already maintain licensing information through K-SMART.</p>
          <p>However, viewing licensing records as spreadsheets or individual entries makes it difficult to understand their geographical distribution.</p>
          <p>For Panchayat officials, questions such as which wards have more unlicensed establishments, where inspections should be prioritised and which areas have compliance gaps are easier to answer when the information can be explored spatially.</p>
          <p>We wanted to explore how GIS could help bridge this gap.</p>
          <blockquote>The core gap is not the absence of data, but the lack of spatial visibility for informed decision-making.</blockquote>
        </div>
        <div className="lsg-stakeholders">
          <p className="label">People and responsibilities</p>
          {stakeholders.map(([role, need], i) => <div className="lsg-stakeholder" key={role}><span className="label">{String(i + 1).padStart(2, "0")}</span><strong>{role}</strong><p>{need}</p></div>)}
        </div>
      </section>

      <section className="lsg-idea">
        <div>
          <p className="label lsg-kicker">02 / The idea</p>
          <h2>What if licensing data could tell a geographical story?</h2>
          <p>LSG Track was conceived as a GIS-based decision-support layer alongside K-SMART. It uses exported licensing information to support geographic visualisation, ward-level monitoring and compliance exploration.</p>
          <p>K-SMART remains the official system for licensing approvals, fees and statutory records. LSG Track complements that system; it does not replace it.</p>
        </div>
        <ol className="lsg-flow" aria-label="Conceptual licensing data flow">
          {["K-SMART data", "CSV / Excel export", "LSG Track import", "GIS visualisation + compliance analytics", "Inspection and administrative decision support"].map((step, i) => <li key={step}><span className="label">{String(i + 1).padStart(2, "0")}</span><strong>{step}</strong></li>)}
        </ol>
      </section>

      <section className="lsg-map-section" aria-labelledby="lsg-map-title">
        <div className="lsg-section-head">
          <p className="label lsg-kicker">03 / The GIS experience</p>
          <h2 id="lsg-map-title">Seeing the Panchayat<br /><em>differently.</em></h2>
          <p>Leaflet, GeoJSON and map tiles bring enterprise records and administrative boundaries into one view. The repository includes a Kerala local-government boundary dataset and Panchayat ward shapes.</p>
        </div>
        <figure className="lsg-map-image">
          <Image src="/LSG%20Track/Demo.png" alt="Full-width LSG Track GIS map view with satellite imagery, an outlined Panchayat boundary, search and filter controls, map layers and a compliance summary." width={1935} height={834} sizes="(max-width: 760px) 100vw, 88vw" loading="lazy" />
          <figcaption className="label">GIS interface screenshot · satellite tiles, Panchayat boundary, map controls and compliance panel.</figcaption>
        </figure>
        <div className="lsg-layer-note">
          <p className="label">Map layers in the codebase</p>
          <p>Licensed · unlicensed · expired / expiring · pending markers</p>
          <p>Ward compliance choropleth · unlicensed density · inspection density · business density · renewal-due density</p>
          <small>Density views are implemented as map overlays based on application records; their interpretation depends on the accuracy and completeness of imported or demo data.</small>
        </div>
        <div className="lsg-map-tools">
          <div><strong>Boundaries</strong><p>Kerala local-government and ward GeoJSON outlines, with a ward compliance colouring option.</p></div>
          <div><strong>Search &amp; filters</strong><p>Map records can be filtered by text, ward, status, category and inspection state.</p></div>
          <div><strong>Map layers</strong><p>Switch map presentation and turn boundary, marker and hotspot overlays on or off.</p></div>
        </div>
      </section>

      <section className="lsg-modules">
        <div className="lsg-section-head">
          <p className="label lsg-kicker">04 / Beyond the map</p>
          <h2>A map was<br /><em>only the beginning.</em></h2>
          <p>The application connects the GIS view to day-to-day records and workflows. Feature availability depends on demo data and Firebase configuration.</p>
        </div>
        <div className="lsg-module-list">
          {modules.map((module) => <article className="lsg-module" key={module.number}><span className="label">{module.number}</span><h3>{module.title}</h3><p>{module.text}</p></article>)}
        </div>
        <p className="lsg-small-note">One supplied visual shows the map experience. Separate dashboard, registry, import and report screenshots were not available in the current workspace, so those modules are described rather than represented by fabricated screens.</p>
      </section>

      <section className="lsg-architecture-section">
        <div className="lsg-section-head">
          <p className="label lsg-kicker">05 / How the system works</p>
          <h2>Connecting records,<br /><em>locations and decisions.</em></h2>
          <p>The operational data layer uses Firestore when Firebase is configured. Without it, the application can run with Panchayat-partitioned browser demo data. That local mode is not shared across users or devices. Authentication itself still requires Firebase.</p>
        </div>
        <SystemDiagram />
      </section>

      <section className="lsg-technology">
        <div className="lsg-section-head">
          <p className="label lsg-kicker">06 / Technical implementation</p>
          <h2>Building<br /><em>the platform.</em></h2>
        </div>
        <div className="lsg-tech-list">{technologies.map(([group, stack, use]) => <div className="lsg-tech-row" key={group}><p className="label">{group}</p><strong>{stack}</strong><p>{use}</p></div>)}</div>
      </section>

      <section className="lsg-feedback">
        <div className="lsg-section-head">
          <p className="label lsg-kicker">07 / Product thinking &amp; feedback</p>
          <h2>Building around<br /><em>the people who use it.</em></h2>
        </div>
        <div className="lsg-feedback-copy">
          <p>The project presentation records pilot feedback from a Panangad Panchayat Secretary and an Olavanna Panchayat Ward Member. The themes were practical: improve the map experience, include a Health Inspector role, simplify the dashboard and provide multilingual support.</p>
          <p>That feedback made the product questions more specific: what should be prominent for each role, how much map complexity is useful, and where language support matters in routine work. It is pilot feedback, not formal usability research or evidence of large-scale deployment.</p>
          <div className="lsg-feedback-tags"><span>Map experience</span><span>Health Inspector role</span><span>Simpler dashboard</span><span>Multilingual support</span></div>
        </div>
      </section>

      <section className="lsg-roles">
        <div className="lsg-section-head">
          <p className="label lsg-kicker">08 / Designing for different roles</p>
          <h2>Different responsibilities.<br /><em>Different views.</em></h2>
          <p>Route-level access control is implemented for four principal roles. The permissions reflect different workflows rather than treating every user as an administrator.</p>
        </div>
        <div className="lsg-role-list">
          <div><strong>Administrator</strong><p>System-level access across the application.</p></div>
          <div><strong>Secretary</strong><p>Administrative overview, map, registry, reports and renewal workflows.</p></div>
          <div><strong>Field Officer</strong><p>Dashboard, registry and K-SMART data synchronisation workflows.</p></div>
          <div><strong>Ward Member</strong><p>Dashboard hand-off to field survey, with ward-oriented reporting.</p></div>
        </div>
      </section>

      <section className="lsg-contribution">
        <p className="label lsg-kicker">09 / My contribution</p>
        <h2>What we<br /><em>worked on.</em></h2>
        <div>
          <p>LSG Track is a Group 9 project by me and Sredha Manoj at Government Engineering College Palakkad. The portfolio project record describes our work as product design and full-stack development, including mapping the licensing workflow and building the application around it.</p>
          <p>The available materials do not define a reliable task-by-task split between us, so I’m presenting this as collaborative work rather than assigning features to one person.</p>
        </div>
      </section>

      <section className="lsg-challenges">
        <div className="lsg-section-head">
          <p className="label lsg-kicker">10 / Challenges &amp; limitations</p>
          <h2>What we learned<br /><em>while building it.</em></h2>
        </div>
        <div className="lsg-limitations">
          <p>Several constraints are visible in the implementation and its documentation. These are useful to distinguish from challenges we cannot independently attribute to a particular development moment.</p>
          <ul>
            <li><strong>Geographic alignment:</strong> records need usable coordinates and trustworthy Panchayat and ward boundary data to appear in the right place.</li>
            <li><strong>Imported files:</strong> CSV and Excel exports may vary in their headers and completeness; heuristic matching and duplicate detection help, but do not make source data infallible.</li>
            <li><strong>Demo storage:</strong> LocalStorage demo records are browser-specific and do not provide multi-user or cross-device synchronisation.</li>
            <li><strong>Field workflow:</strong> drafts can be stored locally and handed off, but full offline-first field synchronisation is not implemented.</li>
            <li><strong>WhatsApp:</strong> renewal messages are pre-filled links that a person opens and sends; there is no automated WhatsApp Business API delivery.</li>
            <li><strong>Language:</strong> the English/Malayalam framework exists, while the repository reports incomplete Malayalam translation coverage.</li>
            <li><strong>Account approval:</strong> new Firebase accounts require manual Firestore approval; there is no in-app approve/reject screen in the documented implementation.</li>
            <li><strong>K-SMART connection:</strong> data exchange is by exported file, not a direct live API integration.</li>
          </ul>
        </div>
      </section>

      <section className="lsg-outcome">
        <p className="label lsg-kicker">11 / The outcome</p>
        <h2>From records to<br /><em>a more visible picture.</em></h2>
        <p>LSG Track brings geographic enterprise monitoring, ward-level compliance visibility, file-based data synchronisation, field reporting, renewal tracking, administrative analytics and role-specific routes into one prototype.</p>
        <p>That is the outcome we can support from the implementation—not a claim of government adoption, statewide impact or measured administrative savings.</p>
      </section>

      <section className="lsg-reflection">
        <p className="label lsg-kicker">12 / Reflection</p>
        <h2>More than building<br />another dashboard.</h2>
        <p>LSG Track pushed me to think beyond individual screens and features.</p>
        <p>The project involved understanding an administrative problem, thinking about the people who would use the system, organising information geographically and connecting different workflows into one application.</p>
        <p>Working on a GIS-based platform also introduced me to a different side of product development. A map is not just a visual element. The data behind it, the boundaries, the filters and the decisions users make from it all matter.</p>
        <p>The project helped me understand how software can be designed around real administrative workflows rather than just technical functionality.</p>
      </section>

      {gallery.length > 0 && (
        <section className="lsg-gallery" aria-labelledby="lsg-gallery-title">
          <div className="lsg-section-head">
            <p className="label lsg-kicker">Inside LSG Track</p>
            <h2 id="lsg-gallery-title">A closer look at<br /><em>the map and interface.</em></h2>
            <p>The authentic visual material available in this workspace.</p>
          </div>
          <ImageGallery images={gallery} title={project.title} />
        </section>
      )}

      <footer className="lsg-closing">
        <p className="label lsg-kicker">Group 9 · Government Engineering College Palakkad</p>
        <h2>Making information easier to see,<br /><em>understand and act upon.</em></h2>
        <div className="lsg-project-links">
          {project.links?.map((item) => <a className="story-external-link label" href={item.href} key={item.href} target="_blank" rel="noopener noreferrer">{item.label}<ArrowUpRight size={14} aria-hidden="true" /></a>)}
        </div>
        <nav className="lsg-pagination" aria-label="Browse project stories">
          <Link href={`/projects/${previous.slug}`}><span className="label"><ArrowLeft size={13} aria-hidden="true" /> Previous project</span><strong>{previous.title}</strong></Link>
          <Link className="label" href="/#index">Back to projects</Link>
          <Link href={`/projects/${next.slug}`}><span className="label">Next project <ArrowRight size={13} aria-hidden="true" /></span><strong>{next.title}</strong></Link>
        </nav>
      </footer>
    </main>
  );
}
