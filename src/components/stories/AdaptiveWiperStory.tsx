import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/data";
import { PROJECTS } from "@/lib/data";
import ImageGallery from "./ImageGallery";

const thresholds = [
  { condition: "Dry", range: "Above 3500", value: 0, level: 0 },
  { condition: "Light rain", range: "2500–3500", value: 100, level: 1 },
  { condition: "Moderate rain", range: "1200–2500", value: 170, level: 2 },
  { condition: "Heavy rain", range: "Below 1200", value: 255, level: 3 },
];

const parts = [
  ["ESP32", "Reads the sensor’s analog output, applies the thresholds and issues PWM commands."],
  ["Resistive rain sensor", "Changes its analog reading as moisture alters conductivity across its exposed tracks."],
  ["BTS7960 motor driver", "Interfaces the ESP32’s low-power control signals with the wiper motor power stage."],
  ["Varroc AA52 wiper motor", "Provides the mechanical movement for the wiper assembly."],
  ["Acrylic windshield", "A 60 × 45 cm, 3 mm test surface inclined at approximately 60°."],
  ["Wiper assembly", "30 cm blade, 45 cm total structural length and approximately 130 g moving mass."],
  ["Push button + supply", "GPIO 13 toggles auto mode / motor-off. A 12 V, 5 A DC adapter supplies the motor stage."],
];

function ArchitectureDiagram() {
  return (
    <figure className="wiper-architecture">
      <svg viewBox="0 0 1120 480" role="img" aria-labelledby="wiper-diagram-title wiper-diagram-desc">
        <title id="wiper-diagram-title">Adaptive wiper system architecture</title>
        <desc id="wiper-diagram-desc">Analog rain sensor input flows to ESP32 ADC GPIO 34, rainfall classification and PWM GPIO 18, then to a BTS7960 driver, Varroc AA52 motor and mechanical wiper. A button connects to GPIO 13. A 12 volt, 5 amp supply powers the driver and motor.</desc>
        <defs>
          <marker id="wiper-arrow-signal" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#3C6EB4" /></marker>
          <marker id="wiper-arrow-power" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#b87921" /></marker>
          <marker id="wiper-arrow-mechanical" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="#1e1e1e" /></marker>
        </defs>
        <g className="wiper-signal-lines">
          <path d="M208 115H238M408 115H438M608 115H638M808 115H838" markerEnd="url(#wiper-arrow-signal)" />
          <path d="M323 272V168" markerEnd="url(#wiper-arrow-signal)" />
        </g>
        <g className="wiper-power-lines">
          <path d="M718 310V240H1038V115H1018" markerEnd="url(#wiper-arrow-power)" />
          <path d="M928 158V280" markerEnd="url(#wiper-arrow-power)" />
        </g>
        <path className="wiper-mechanical-line" d="M928 358V400" markerEnd="url(#wiper-arrow-mechanical)" />
        <g className="wiper-diagram-node"><rect x="28" y="72" width="180" height="86" /><text x="118" y="105" textAnchor="middle">Rain sensor</text><text className="wiper-diagram-small" x="118" y="130" textAnchor="middle">Analog output</text></g>
        <g className="wiper-diagram-node"><rect x="238" y="72" width="170" height="86" /><text x="323" y="105" textAnchor="middle">ESP32</text><text className="wiper-diagram-small" x="323" y="130" textAnchor="middle">GPIO 34 · ADC</text></g>
        <g className="wiper-diagram-node"><rect x="438" y="72" width="170" height="86" /><text x="523" y="105" textAnchor="middle">Classify rain</text><text className="wiper-diagram-small" x="523" y="130" textAnchor="middle">Threshold logic</text></g>
        <g className="wiper-diagram-node"><rect x="638" y="72" width="170" height="86" /><text x="723" y="105" textAnchor="middle">PWM command</text><text className="wiper-diagram-small" x="723" y="130" textAnchor="middle">GPIO 18 · 8-bit</text></g>
        <g className="wiper-diagram-node"><rect x="838" y="72" width="180" height="86" /><text x="928" y="105" textAnchor="middle">BTS7960</text><text className="wiper-diagram-small" x="928" y="130" textAnchor="middle">Motor driver</text></g>
        <g className="wiper-diagram-node"><rect x="238" y="272" width="170" height="78" /><text x="323" y="304" textAnchor="middle">Push button</text><text className="wiper-diagram-small" x="323" y="329" textAnchor="middle">GPIO 13 · mode</text></g>
        <g className="wiper-diagram-node wiper-power-node"><rect x="638" y="310" width="160" height="78" /><text x="718" y="342" textAnchor="middle">12 V · 5 A</text><text className="wiper-diagram-small" x="718" y="367" textAnchor="middle">DC supply</text></g>
        <g className="wiper-diagram-node"><rect x="838" y="280" width="180" height="78" /><text x="928" y="312" textAnchor="middle">Varroc AA52</text><text className="wiper-diagram-small" x="928" y="337" textAnchor="middle">Wiper motor</text></g>
        <g className="wiper-diagram-node wiper-mechanical-node"><rect x="838" y="400" width="180" height="60" /><text x="928" y="437" textAnchor="middle">Wiper assembly</text></g>
        <text className="wiper-diagram-legend" x="28" y="220">CONTROL SIGNAL</text>
        <line className="wiper-signal-lines" x1="28" y1="240" x2="82" y2="240" />
        <text className="wiper-diagram-legend" x="638" y="432">MOTOR POWER</text>
        <line className="wiper-power-lines" x1="638" y1="450" x2="692" y2="450" />
      </svg>
      <figcaption className="label">Control signals and motor-power path are shown separately.</figcaption>
    </figure>
  );
}

function PwmWave({ level }: { level: number }) {
  if (level === 0) return <svg viewBox="0 0 160 30" aria-hidden="true"><path d="M2 24H158" /></svg>;
  if (level === 3) return <svg viewBox="0 0 160 30" aria-hidden="true"><path d="M2 5H158" /></svg>;
  const high = 5;
  const low = 25;
  const period = 32;
  const onWidth = level === 1 ? 13 : 21;
  let d = `M0 ${low}`;
  for (let x = 0; x < 160; x += period) {
    d += `H${x}V${high}H${Math.min(x + onWidth, x + period)}V${low}`;
  }
  return <svg viewBox="0 0 160 30" aria-hidden="true"><path d={d} /></svg>;
}

export default function AdaptiveWiperStory({ project }: { project: Project }) {
  const previous = PROJECTS[(project.number + PROJECTS.length - 2) % PROJECTS.length];
  const next = PROJECTS[project.number % PROJECTS.length];

  return (
    <main className="editorial-story wiper-story">
      <nav className="story-nav" aria-label="Project story navigation">
        <Link className="story-back label" href="/#index"><ArrowLeft size={14} aria-hidden="true" /> Back to projects</Link>
        <Link className="story-index label" href="/#top">Avanthika K S</Link>
        <span className="label story-counter">PROJECT / 03</span>
      </nav>

      <header className="wiper-hero">
        <p className="label wiper-eyebrow">Engineering project / Embedded systems</p>
        <h1>Adaptive Windshield<br /><em>Wiper System</em></h1>
        <p className="wiper-tagline">Making the wiper respond to the rain, instead of the other way around.</p>
        <figure className="wiper-hero-figure">
          <Image
            src={project.coverImage?.src ?? "/Adaptive%20windshield%20wiper/Project.jpeg"}
            alt={project.coverImage?.alt ?? "Adaptive windshield wiper prototype on an acrylic windshield test frame"}
            width={1040}
            height={585}
            priority
            sizes="(max-width: 767px) 100vw, 92vw"
          />
          <figcaption className="label">An experimental prototype developed to demonstrate automatic wiping based on rainfall intensity.</figcaption>
        </figure>
        <div className="wiper-hero-bottom">
          <p>A rain-responsive wiper prototype built around embedded sensing and motor control.</p>
          <a className="label wiper-scroll" href="#wiper-problem">Scroll to explore <ArrowDown size={13} aria-hidden="true" /></a>
        </div>
        <dl className="wiper-meta">
          <div><dt className="label">DOMAIN</dt><dd>Embedded systems</dd></div>
          <div><dt className="label">CONTROLLER</dt><dd>ESP32</dd></div>
          <div><dt className="label">HARDWARE</dt><dd>Rain sensor · BTS7960 · DC motor</dd></div>
          <div><dt className="label">DEVELOPMENT</dt><dd>Arduino IDE</dd></div>
          <div><dt className="label">INSTITUTION</dt><dd>GEC Palakkad · ECE</dd></div>
        </dl>
      </header>

      <section className="wiper-problem" id="wiper-problem" aria-labelledby="wiper-problem-title">
        <p className="label wiper-section-index">01 / THE PROBLEM</p>
        <div className="wiper-problem-grid">
          <h2 id="wiper-problem-title">The problem with manual adjustment.</h2>
          <div>
            <p>Conventional windshield wipers generally require the driver to select or adjust the wiping speed according to rainfall conditions. When rainfall changes unexpectedly, the driver may need to interact with the controls while driving.</p>
            <p>This project explores a simple embedded solution that responds to moisture detected on a windshield and automatically adjusts wiper operation.</p>
            <p className="wiper-caveat label">An academic experiment on a physical test rig—not production-ready or tested in a vehicle.</p>
          </div>
        </div>
      </section>

      <section className="wiper-system" aria-labelledby="wiper-system-title">
        <div className="wiper-section-heading">
          <p className="label wiper-section-index">02 / SYSTEM ARCHITECTURE</p>
          <h2 id="wiper-system-title">Let the system <em>decide the speed.</em></h2>
          <p>Moisture changes the sensor reading. The ESP32 turns that reading into a PWM command for the motor driver.</p>
        </div>
        <div className="wiper-flow-inline" aria-label="Rain sensor to ESP32, classification, PWM, motor driver and wiper motor">
          <span>Rain sensor</span><i aria-hidden="true">→</i><span>ESP32 / ADC</span><i aria-hidden="true">→</i><span>Rain class</span><i aria-hidden="true">→</i><span>PWM</span><i aria-hidden="true">→</i><span>Wiper motor</span>
        </div>
        <ArchitectureDiagram />
        <div className="wiper-legend">
          <span><i className="is-control" />Control signal</span>
          <span><i className="is-power" />Motor power</span>
          <span><i className="is-mechanical" />Mechanical movement</span>
        </div>
        <p className="wiper-diagram-note">The Wokwi/control-side simulation shows the sensor, ESP32 and buttons. It does not represent the BTS7960 or 12 V motor-power circuit.</p>
      </section>

      <section className="wiper-classification" aria-labelledby="wiper-classification-title">
        <div className="wiper-section-heading">
          <p className="label wiper-section-index">03 / FROM MOISTURE TO MOTION</p>
          <h2 id="wiper-classification-title">Four readings.<br /><em>Four responses.</em></h2>
          <p>The resistive sensor reading decreases as moisture increases. The firmware assigns a PWM command using the documented thresholds below.</p>
        </div>
        <div className="wiper-thresholds">
          <div className="wiper-table-head label"><span>CONDITION</span><span>ADC READING</span><span>PWM COMMAND</span></div>
          {thresholds.map((row) => (
            <div className={`wiper-threshold-row wiper-level-${row.level}`} key={row.condition}>
              <strong>{row.condition}</strong>
              <span>{row.range}</span>
              <div className="wiper-pwm-cell"><PwmWave level={row.level} /><b>{row.value}</b></div>
            </div>
          ))}
        </div>
        <p className="wiper-pwm-note">Pulse Width Modulation changes the signal duty cycle and therefore the average voltage supplied to the motor. Values shown are 8-bit controller commands—not measured motor RPM.</p>
      </section>

      <section className="wiper-components" aria-labelledby="wiper-components-title">
        <div className="wiper-section-heading">
          <p className="label wiper-section-index">04 / HARDWARE</p>
          <h2 id="wiper-components-title">Parts of the <em>prototype.</em></h2>
        </div>
        <div className="wiper-parts-list">
          {parts.map(([name, description], index) => (
            <article className="wiper-part" key={name}>
              <span className="label">{String(index + 1).padStart(2, "0")}</span>
              <h3>{name}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="wiper-build" aria-labelledby="wiper-build-title">
        <div className="wiper-build-heading">
          <p className="label wiper-section-index">05 / THE PHYSICAL BUILD</p>
          <h2 id="wiper-build-title">A small rig for a real mechanism.</h2>
          <p>The acrylic surface gave us a place to mount the wiper and spray water onto the sensor by hand. The photograph shows the test rig, wiring and laptop used during development.</p>
        </div>
        <div className="wiper-build-specs">
          <p><strong>60 × 45 cm</strong><span>Acrylic surface</span></p>
          <p><strong>3 mm</strong><span>Sheet thickness</span></p>
          <p><strong>≈ 60°</strong><span>Inclination</span></p>
          <p><strong>30 cm</strong><span>Blade length</span></p>
          <p><strong>45 cm</strong><span>Total wiper structure</span></p>
          <p><strong>≈ 130 g</strong><span>Moving mass</span></p>
        </div>
      </section>

      <section className="wiper-firmware" aria-labelledby="wiper-firmware-title">
        <div className="wiper-section-heading">
          <p className="label wiper-section-index">06 / FIRMWARE</p>
          <h2 id="wiper-firmware-title">Translating sensor readings into movement.</h2>
          <p>Arduino IDE firmware reads the sensor, classifies the value and sets the motor command. The button is polled in the main loop and toggles automatic mode or motor-off mode.</p>
        </div>
        <div className="wiper-code-layout">
          <pre className="wiper-code"><code>{`#define RPWM 18
#define LPWM 19
#define RAIN_SENSOR 34
#define buttonPin 13

int rain = analogRead(RAIN_SENSOR);

if (rain > 3500) {
  motorStop();
} else if (rain < 1200) {
  motorRun(255);
} else if (rain < 2500) {
  motorRun(170);
} else {
  motorRun(100);
}`}</code></pre>
          <div className="wiper-code-notes">
            <p><strong>Sensor input</strong><br />`analogRead()` samples GPIO 34. Conditional thresholds classify dry, light, moderate and heavy rain.</p>
            <p><strong>Motor output</strong><br />`ledcAttach(RPWM, 1000, 8)` configures the PWM output; `ledcWrite()` sends the 0–255 command. LPWM is held low.</p>
            <p><strong>Mode button</strong><br />GPIO 13 uses `INPUT_PULLUP`. A falling edge toggles `autoMode`, followed by a 300 ms delay for debounce. Motor-off mode stops the motor.</p>
          </div>
        </div>
      </section>

      <section className="wiper-testing" aria-labelledby="wiper-testing-title">
        <div className="wiper-section-heading">
          <p className="label wiper-section-index">07 / TESTING & OBSERVATIONS</p>
          <h2 id="wiper-testing-title">Testing the response.</h2>
          <p>Water was manually sprayed onto the sensor at different intensities to simulate rainfall. These are the ADC ranges and output commands recorded for the prototype—not RPM measurements or theoretical performance claims.</p>
        </div>
        <div className="wiper-observations">
          {thresholds.map((row) => (
            <article className="wiper-observation" key={row.condition}>
              <span className="label">0{row.level + 1}</span>
              <h3>{row.condition}</h3>
              <p className="wiper-observation-reading">ADC {row.range}</p>
              <p className="wiper-observation-pwm">PWM {row.value}</p>
              <p>{["Motor stopped.", "Slow wiping response.", "Faster wiping response.", "Maximum commanded motor output."][row.level]}</p>
            </article>
          ))}
        </div>
        <p className="wiper-button-test">The manual button was also checked to switch the motor off during operation.</p>
      </section>

      <section className="wiper-reflection" aria-label="Challenges, future scope and reflection">
        <div className="wiper-challenges">
          <p className="label wiper-section-index">08 / WHAT DIDN’T WORK PERFECTLY</p>
          <h2>Real hardware has <em>its own timing.</em></h2>
          <ol>
            <li>Startup signal fluctuations sometimes caused unwanted motor activation.</li>
            <li>The physical push button did not always respond reliably.</li>
            <li>Mechanical inertia and motor characteristics made small speed changes difficult to distinguish.</li>
            <li>The exposed rain sensor was sensitive to dust, grease and residual moisture.</li>
            <li>There was no encoder or limit-switch feedback for accurate wiper positioning.</li>
          </ol>
        </div>
        <div className="wiper-future">
          <p className="label wiper-section-index">FUTURE SCOPE / NOT IMPLEMENTED</p>
          <h3>Where it could go next.</h3>
          <p>Vehicle-speed sensing · Additional environmental sensors · ESP32 Wi-Fi/Bluetooth monitoring · Better calibration and filtering · Feedback-based positioning · Rainfall prediction · Computer-vision research · Vehicle integration and automotive testing.</p>
        </div>
        <div className="wiper-learning">
          <p className="label wiper-section-index">A PERSONAL NOTE</p>
          <h3>What I learned from building it.</h3>
          <p>Working on this project gave me an opportunity to understand how different parts of an embedded system come together. It was interesting to see how a small change in sensor readings could influence the behaviour of an actual motor.</p>
          <p>Beyond writing the code, the project helped me understand hardware interfacing, PWM control, sensor calibration and the practical challenges that appear when software interacts with physical components.</p>
          <p>It also taught me that getting something to work in theory and getting it to behave consistently in a physical prototype are two different things.</p>
        </div>
      </section>

      <section className="wiper-gallery" aria-labelledby="wiper-gallery-title">
        <div className="wiper-section-heading">
          <p className="label wiper-section-index">09 / PROJECT NOTES</p>
          <h2 id="wiper-gallery-title">A closer look at <em>the setup.</em></h2>
          <p>The prototype leads the story; these two images document the control-side simulation and wiring concept. Neither is presented as the completed motor-power circuit.</p>
        </div>
        {project.gallery?.length ? <ImageGallery images={project.gallery} title="Adaptive Windshield Wiper System" /> : null}
      </section>

      <footer className="wiper-closing">
        <p className="label wiper-section-index">A PROJECT NOTE / 2026</p>
        <h2>Built to understand how hardware responds to the real world.</h2>
        <p>This project was an opportunity to explore embedded control beyond the screen—connecting sensor inputs, microcontroller logic and physical movement through a working prototype.</p>
        <a className="wiper-repository label" href="https://github.com/AVA-NTHIKA14/Mini-Project" target="_blank" rel="noopener noreferrer">GitHub repository <ArrowUpRight size={14} aria-hidden="true" /></a>
        <nav className="wiper-next-prev" aria-label="Project navigation">
          <Link href={`/projects/${previous.slug}`}><span className="label"><ArrowLeft size={13} aria-hidden="true" /> Previous project</span><strong>{previous.title}</strong></Link>
          <Link href="/#index" className="wiper-back-projects label">Back to Projects</Link>
          <Link href={`/projects/${next.slug}`} className="wiper-next"><span className="label">Next project <ArrowRight size={13} aria-hidden="true" /></span><strong>{next.title}</strong></Link>
        </nav>
      </footer>
    </main>
  );
}
