import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data";
import { PROJECTS } from "@/lib/data";
import ImageGallery from "./ImageGallery";

const photos = {
  prototype: "/Care%20Ring/prototype.jpg",
  event: "/Care%20Ring/The%20event.jpg",
  presentation: "/Care%20Ring/care-ring-presentation.jpg",
};

const gestures = [
  ["One tap", "WATER"],
  ["Two taps", "FOOD"],
  ["Three taps", "WASHROOM"],
  ["Long press", "EMERGENCY"],
  ["Four or more taps", "IGNORED"],
];

const steps = [
  ["Touch", "Sensor input on GPIO 4"],
  ["Recognise", "ESP32 groups taps or a long press"],
  ["Confirm", "SH1106 OLED shows the request"],
  ["Notify", "A background task attempts caregiver email"],
];

export default function CareRingStory({ project }: { project: Project }) {
  const previous = PROJECTS[(project.number + PROJECTS.length - 2) % PROJECTS.length];
  const next = PROJECTS[project.number % PROJECTS.length];
  // The prototype already has the lead image. The journal keeps the two other event photographs.
  const journalImages = project.gallery?.filter((image) => image.src !== photos.prototype) ?? [];

  return (
    <main className="editorial-story care-ring-story">
      <nav className="story-nav" aria-label="Project story navigation">
        <Link className="story-back label" href="/#index"><ArrowLeft size={14} aria-hidden="true" /> Projects</Link>
        <Link className="story-index label" href="/#top">Avanthika K S</Link>
        <span className="label story-counter">PROJECT / 02</span>
      </nav>

      {/* A — Project introduction */}
      <header className="care-intro">
        <div className="care-intro-photo">
          <Image
            src={photos.prototype}
            alt="CareRing prototype in its 3D-printed enclosure, with WATER shown on the OLED"
            fill
            priority
            sizes="100vw"
          />
          <p className="label care-photo-caption">A touch pattern becomes a request on the OLED.</p>
        </div>
        <div className="care-intro-copy">
          <div className="care-intro-title">
            <p className="label care-eyebrow">Assistive technology · Embedded systems · Hackathon prototype</p>
            <h1>CareRing</h1>
            <p className="care-tagline">A little touch, a way to ask for help.</p>
          </div>
          <div className="care-intro-details">
            <p>{project.lede}</p>
            <dl>
              <div><dt className="label">EVENT</dt><dd>Superhuman Lab – Claude Impact Lab</dd></div>
              <div><dt className="label">WHERE / WHEN</dt><dd>TinkerSpace Calicut · 2026</dd></div>
              <div><dt className="label">MY ROLE</dt><dd>Hardware and Firmware Prototyping</dd></div>
            </dl>
          </div>
        </div>
      </header>

      {/* B — The idea and the build */}
      <section className="care-case" aria-labelledby="care-case-title">
        <div className="care-case-heading">
          <p className="label care-eyebrow">01 — The idea and the build</p>
          <h2 id="care-case-title">A small movement.<br /><em>A way to be heard.</em></h2>
        </div>

        <div className="care-case-origin">
          <h3>Where the idea started.</h3>
          <div className="care-problem-copy">
            {project.problem.split(/\n\n/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
            <p className="care-research-note label">We arrived at this through team discussions and prior observations—not interviews with residents.</p>
          </div>
        </div>

        <div className="care-interaction">
          <div className="care-interaction-intro">
            <p className="label care-eyebrow">The interaction</p>
            <h3>What if a touch could communicate a need?</h3>
            <p>We chose a touch-based interface so one small movement could become a clear request. The display confirms what the device understood; routine and emergency requests can trigger caregiver email.</p>
          </div>
          <div className="care-gesture-list" aria-label="CareRing gesture mapping">
            {gestures.map(([gesture, request], index) => (
              <div className="care-gesture-row" key={gesture}>
                <span className="label">{String(index + 1).padStart(2, "0")}</span>
                <span>{gesture}</span>
                <strong className={request === "IGNORED" ? "is-ignored" : ""}>{request}</strong>
              </div>
            ))}
          </div>
        </div>

        <div className="care-implementation">
          <div className="care-implementation-heading">
            <p className="label care-eyebrow">From touch to notification</p>
            <h3>Making the interaction work.</h3>
          </div>
          <ol className="care-flow">
            {steps.map(([title, description], index) => (
              <li key={title}>
                <span className="label">{String(index + 1).padStart(2, "0")}</span>
                <h4>{title}</h4>
                <p>{description}</p>
              </li>
            ))}
          </ol>
          <div className="care-implementation-copy">
            <p>The build uses an ESP32 development board, touch sensor on GPIO 4, SH1106 128×64 OLED over I²C, and a 3D-printed enclosure. The firmware is Arduino/C++ with Adafruit GFX and SH110X, ESP Mail Client, ESP32 WebServer and Preferences for flash storage.</p>
            <p>We kept mail transmission in a separate FreeRTOS queue and task, so network work does not block touch processing. The ESP32-hosted settings page lets a caregiver edit the request labels; Preferences saves them to flash.</p>
          </div>
          <div className="care-timing-line" aria-label="Firmware timing safeguards">
            <p><strong>50 ms</strong><span>debounce</span></p>
            <p><strong>500 ms</strong><span>tap window</span></p>
            <p><strong>800 ms</strong><span>long press</span></p>
            <p><strong>60 s / 15 s</strong><span>routine / emergency cooldown</span></p>
            <p><strong>4 attempts</strong><span>5 s × attempt retry backoff</span></p>
          </div>
        </div>

        <div className="care-case-ending">
          <div>
            <p className="label care-eyebrow">My contribution</p>
            <h3>Hardware and firmware prototyping.</h3>
            <p>I worked on the touch interaction and ESP32 firmware: gesture recognition, OLED feedback and connecting a request to the caregiver notification workflow. CareRing was a collaborative project with Ashwin Menon and Basila Saidalavi.</p>
            <p className="care-team-line label">Avanthika K S <span>·</span> Ashwin Menon <span>·</span> Basila Saidalavi</p>
          </div>
          <aside>
            <p className="label care-eyebrow">What we made — and what remains</p>
            <p>A working USB-powered prototype in its 3D-printed enclosure. Email delivery depends on Wi-Fi and is not guaranteed; the prototype has not been tested with real users and is not a validated medical or emergency-response device.</p>
            <p><strong>Possible next steps, not implemented:</strong> a smaller battery-powered enclosure, a caregiver dashboard, testing with caregivers and people with mobility challenges, and exploring personalised touch patterns using AI.</p>
          </aside>
        </div>
      </section>

      {/* C — Personal field notes, with the photo journal woven into the story */}
      <article className="care-journal" aria-labelledby="care-journal-title">
        <header className="care-journal-heading">
          <p className="label care-eyebrow">02 — Field notes / Calicut, 2026</p>
          <h2 id="care-journal-title">Behind the build</h2>
          <p className="care-journal-deck">One night, one idea, and a little touch that could ask for help.</p>
          <p>Somewhere between learning to solder, experimenting with hardware and figuring out what we could build, CareRing happened.</p>
        </header>

        <div className="care-journal-story">
          <section className="care-journal-entry">
            <span className="label care-journal-number">01</span>
            <div>
              <p className="label care-journal-kicker">THE CHALLENGE</p>
              <p>Superhuman Lab: Calicut was Kerala&apos;s first Claude Community event—a one-night experience at TinkerSpace Calicut. It was organised by Elseplay, Rohaan Goswami and Shubhangi Gupta with TinkerHub, around assistive technology through AI and hardware.</p>
              <p>Our challenge was to identify a problem faced by bedridden people and explore an assistive solution. We had a short time to take an idea from discussion to something we could demonstrate.</p>
            </div>
          </section>

          <section className="care-journal-entry">
            <span className="label care-journal-number">02</span>
            <div>
              <p className="label care-journal-kicker">WHERE WE STARTED</p>
              <p>In our team discussions, we talked about how paralysis can affect people differently. Someone might find speaking difficult while still being able to move a finger. Some of us had seen similar situations or had caregiving experiences in our families.</p>
              <p>We kept returning to an ordinary need—water, food or help using the washroom—at a moment when a caregiver wasn&apos;t nearby. Could one small movement say what was needed? That became the question behind CareRing.</p>
              <p className="care-journal-note label">This came from discussion and prior observation. We did not interview residents at a palliative care centre.</p>
            </div>
          </section>

          <section className="care-journal-entry care-journal-learning">
            <span className="label care-journal-number">03</span>
            <div>
              <p className="label care-journal-kicker">LEARNING ALONG THE WAY</p>
              <p>The workshops covered 3D printing, soldering and computer vision. I had limited hands-on hardware experience, so getting to experiment with physical components made a real difference to my confidence.</p>
              <p>The TinkerSpace mentors and organising team were there when we needed guidance. I started the event unsure of how comfortable I would be with hardware; I left much more willing to try, test and learn as I went.</p>
            </div>
            <p className="care-workshop-note">3D printing<br />Soldering<br />Computer vision</p>
          </section>

          <div className="care-journal-break">
            <p className="label care-eyebrow">A few moments along the way</p>
            {journalImages.length > 0 && <ImageGallery images={journalImages} title="CareRing — event photo journal" />}
          </div>

          <section className="care-journal-entry">
            <span className="label care-journal-number">04</span>
            <div>
              <p className="label care-journal-kicker">BUILDING TOGETHER</p>
              <p>We chose touch as a way to turn a small movement into a few clear signals. Then came the hands-on work: connecting the sensor and OLED to the ESP32, getting tap patterns to resolve into requests, and making sure the screen showed what had been recognised.</p>
              <p>We added email notifications and made the messages editable. Accidental or repeated touches needed thought too, so debounce and cooldowns helped keep the interaction deliberate. Separating email retries from the touch loop meant a slow network didn&apos;t have to pause the device&apos;s response.</p>
              <p>CareRing was a team effort with Ashwin Menon and Basila Saidalavi. I was glad to contribute to the hardware and firmware side while learning how much coordination a small prototype takes.</p>
            </div>
          </section>

          <section className="care-journal-entry care-journal-last">
            <span className="label care-journal-number">05</span>
            <div>
              <p className="label care-journal-kicker">WHAT I TOOK AWAY</p>
              <p>We didn&apos;t win, but we left with a working prototype, new hardware skills and a valuable experience of building together. I came away more confident experimenting with embedded systems and with a clearer sense of what would need to improve next.</p>
              <p>CareRing is still a prototype. It needs more development and real-user testing before it can be considered dependable for the people it is meant to support. That unfinished part matters: we made a first version, not a final answer.</p>
            </div>
          </section>
        </div>
      </article>

      {/* D — The gallery is part of the journal above; only unseen photos are included. */}

      {/* E — Quiet closing */}
      <footer className="care-closing">
        <div className="care-closing-reflection">
          <p className="label care-eyebrow">03 — A note to end on</p>
          <p className="care-closing-line">A first prototype can be useful—and still have a lot left to learn.</p>
        </div>
        <div className="care-closing-links">
          {project.links?.map((item) => (
            <a href={item.href} target="_blank" rel="noopener noreferrer" key={item.href}>
              <span>{item.label}</span><ArrowUpRight size={15} aria-hidden="true" />
            </a>
          ))}
        </div>
        <nav className="care-story-nav" aria-label="Browse project stories">
          <Link href={`/projects/${previous.slug}`}><span className="label"><ArrowLeft size={13} aria-hidden="true" /> Previous</span><strong>{previous.title}</strong></Link>
          <Link href="/#index" className="label care-all-projects">All projects</Link>
          <Link href={`/projects/${next.slug}`} className="care-next"><span className="label">Next <ArrowRight size={13} aria-hidden="true" /></span><strong>{next.title}</strong></Link>
        </nav>
      </footer>
    </main>
  );
}
