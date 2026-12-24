export const BRAND = "Avanthika K S";
export const ROLE = "UI/UX design · frontend · embedded";
export const CITY = "Kozhikode";
export const REGION = "Kerala, India";
export const TIMEZONE = "Asia/Kolkata";
export const EMAIL = "avanthikaks1874@gmail.com";
export const ACCENT = "#3C6EB4"; // Fedora blue
export const PAPER = "#F6F5F4"; // Adwaita light
export const PLATE_INK = "#1E1E1E"; // Adwaita dark
export const EYEBROW = "ECE undergraduate · UI/UX designer · builder";
export const LEDE = "I’m Avanthika — a final-year ECE undergraduate at GEC Palakkad, based in Kozhikode. I design the interface, build the frontend, and wire the hardware until the idea actually runs.";
export const STATEMENT = "I follow a question from *the first sketch to the working thing*.";
export const STATEMENT_NOTE = "That habit runs through everything here — research and flows, production-ready React, and embedded prototypes tested on a real bench.";
export const QUOTE = "“Start with the person, stay curious about the problem, and *make the next step easier*.”";
export const QUOTE_AUTHOR = "Avanthika K S";
export const QUOTE_ROLE = "How I work · Kozhikode";

export const ASIDE = {
  hero: "നമസ്കാരം (hello)",
  practice: "ആദ്യം കേൾക്കാം (first, listen)",
  contact: "ഒരു ചായ കുടിച്ചാലോ? (shall we grab a chai?)",
  footer: "നന്ദി (thanks) for scrolling this far",
} as const;

export const LINKS = {
  github: "https://github.com/AVA-NTHIKA14",
  linkedin: "https://www.linkedin.com/in/avanthika-ks/",
  mulearn: "https://app.mulearn.org/profile/avanthikaks@mulearn",
} as const;

/** Splits copy on *emphasis* markers for the plain and reduced-motion renderings. */
export function emphasisParts(copy: string) {
  const [before, rest = ""] = copy.split("*");
  const [emphasis, after = ""] = rest.split("*");
  return { before, emphasis, after };
}

export const PLATE_NAMES = [
  "The object",
  "Wordmark",
  "Initial",
  "The grid",
  "Key frame",
  "Spread",
  "Interface",
  "Poster series",
  "Ticket",
  "The mark",
  "Component sheet",
  "Cover",
  "Specimen",
  "Pattern",
  "Packaging",
  "Halftone study",
  "Screen",
  "Lab note",
] as const;

export type Project = {
  number: number;
  slug: string;
  title: string;
  discipline: string;
  kind: string;
  year: string;
  client: string;
  scope: string[];
  role: string;
  colours: { g: string; k: string; p: string; s: string };
  plates: number[]; // 0-based indices into PLATE_NAMES / the 18 templates
  lede: string;
  problem: string;
  process: string;
  stack: string[];
  outcome: string;
  next?: string;
  links?: { label: string; href: string }[];
  tagline?: string;
  event?: string;
  location?: string;
  team?: string[];
  /** Curated home-page fields for the six selected projects. */
  makerNote?: string;
  coverFit?: "cover" | "contain";
  card?: { lane: string; context: string };
  coverImage?: { src: string; alt: string };
  gallery?: { src: string; alt: string; caption: string; width: number; height: number }[];
  story?: { intro: string; sections: { title: string; body: string }[] };
};

/** Portfolio projects, drawn from the GitHub archive, college work and hackathons. */
export const PROJECTS: Project[] = [
  {
    number: 1, slug: "lsg-track", title: "LSG Track", discipline: "Civic technology · GIS", kind: "Academic / product development", year: "2026",
    client: "Group 9 · Government Engineering College Palakkad", scope: ["Civic technology", "GIS & mapping", "Full-stack development"],
    role: "Collaborative product design and full-stack development with Sredha Manoj",
    team: ["Avanthika K S", "Sredha Manoj"],
    colours: { g: "#DDE8DF", k: "#18352A", p: "#F6F5F4", s: "#4F8266" }, plates: [0, 1, 2],
    tagline: "Making local governance more spatially aware.",
    makerNote: "Co-designed and built the full-stack app with Sredha — Leaflet maps, ward views, field surveys and reports in React + TypeScript.",
    coverFit: "contain",
    card: { lane: "Civic tech · GIS & mapping", context: "2026 · Academic project" },
    lede: "A GIS-based enterprise monitoring platform that helps Kerala Grama Panchayats visualise licensed establishments, monitor compliance and plan inspections using spatial data.",
    problem: "Kerala’s local self-government institutions already maintain licensing information through K-SMART. But spreadsheets and individual records make the geographic distribution difficult to see. Which wards may need attention? Where are compliance gaps? We explored how a map could make those questions easier to investigate.",
    process: "We built LSG Track as a decision-support layer beside K-SMART: a React and TypeScript web app with Leaflet maps, Kerala LSG boundaries, ward views, registry workflows, CSV/Excel imports, field surveys, reports and renewals. The repository describes pilot feedback from the Panangad Panchayat Secretary; LSG Track does not replace the official ERP.",
    stack: ["React 19", "TypeScript", "Vite", "React Router", "Tailwind CSS", "Leaflet", "GeoJSON", "Firebase / local demo storage", "SheetJS", "Recharts", "i18next", "Vitest"],
    outcome: "A working decision-support prototype with local demo data and Firebase-backed operational storage when configured. It has been reviewed in a limited pilot context; this is not evidence of statewide deployment or impact.",
    next: "Complete Malayalam translation coverage, add an in-app account approval workflow, and explore direct K-SMART integration and more complete offline field capture.",
    links: [
      { label: "GitHub repository", href: "https://github.com/AVA-NTHIKA14/LSG-Track.git" },
      { label: "Live application", href: "https://sst-green.vercel.app/" },
    ],
    coverImage: {
      src: "/LSG%20Track/Demo.png",
      alt: "Authentic LSG Track GIS dashboard screenshot showing satellite map tiles, a highlighted Panchayat boundary, map controls and a compliance information panel.",
    },
    gallery: [
      {
        src: "/LSG%20Track/Demo.png",
        alt: "LSG Track GIS dashboard with satellite map, Panchayat boundary, search, filters, layers and compliance summary.",
        caption: "GIS map view · boundary, controls and Panchayat summary.",
        width: 1935,
        height: 834,
      },
      {
        src: "/LSG%20Track/LSG%20Track.png",
        alt: "Desktop and mobile LSG Track interfaces showing the GIS map, layer controls and Panchayat information panel.",
        caption: "The available product presentation: desktop and mobile views of the GIS experience.",
        width: 996,
        height: 864,
      },
    ],
    story: {
      intro: "An attempt to make Panchayat licensing data easier to understand, explore and act upon through geographic information systems.",
      sections: [],
    },
  },
  {
    number: 2, slug: "care-ring", title: "CareRing", discipline: "Assistive Technology · Embedded Systems", kind: "Hackathon Prototype", year: "2026",
    client: "Superhuman Lab – Claude Impact Lab · TinkerSpace Calicut",
    event: "Superhuman Lab – Claude Impact Lab", location: "TinkerSpace Calicut",
    team: ["Avanthika K S", "Ashwin Menon", "Basila Saidalavi"],
    scope: ["Touch patterns", "ESP32", "OLED", "Email alerts"],
    role: "Hardware and firmware prototyping",
    colours: { g: "#254A7C", k: "#122338", p: "#9CC4E4", s: "#E6EAF0" }, plates: [3, 4, 5],
    tagline: "A little touch, a way to ask for help.",
    makerNote: "Hackathon build: ESP32, touch sensor and OLED firmware wired to queue caregiver email alerts.",
    coverFit: "cover",
    card: { lane: "Assistive tech · Embedded systems", context: "2026 · Hackathon prototype" },
    lede: "An ESP32-based wearable assistive technology prototype that translates simple touch patterns into requests for caregivers through an OLED display and email notifications.",
    problem: "We were given a challenge to identify a problem faced by people who are bedridden and explore an assistive technology solution.\n\nDuring our team discussions, we spoke about different forms of paralysis and how they can affect people differently. Some people may have difficulty speaking while still retaining some movement in their fingers.\n\nSome of our team members had seen these situations closely or had experiences with caregiving in their families.\n\nOne situation caught our attention.\n\nImagine being bedridden and needing something as basic as a glass of water or assistance with using the washroom. You depend on another person for these everyday needs. But what happens when your caregiver isn't beside you at that moment?\n\nYou may still be able to move a finger, but how do you communicate what you need?\n\nThat became the problem we wanted to explore.",
    process: "The touch input is read by an ESP32 and classified as a single, double or triple tap, a long press, or four-or-more taps. The selected request is shown on a SH1106 OLED and routine or emergency emails are queued for a separate FreeRTOS task. Caregiver message text can be changed on an ESP32-hosted settings page and saved in flash.",
    stack: ["ESP32", "Arduino / C++", "Touch sensor · GPIO 4", "SH1106 128×64 OLED", "I²C", "ESP Mail Client", "ESP32 WebServer", "Preferences", "FreeRTOS"],
    outcome: "A working USB-powered prototype in a 3D-printed enclosure. The OLED confirms requests and the firmware queues caregiver email notifications. The prototype has not had real-user validation; email delivery depends on Wi-Fi and is not guaranteed. It is not a validated medical or emergency-response device.",
    next: "Possible next steps—not implemented yet—include a smaller enclosure, battery power, a caregiver dashboard, testing with caregivers and people with mobility challenges, and exploring personalised touch-pattern recognition using AI.",
    links: [
      { label: "GitHub repository", href: "https://github.com/AVA-NTHIKA14/Care-Ring" },
      { label: "Demo video", href: "https://github.com/AVA-NTHIKA14/Care-Ring/blob/main/docs/images/demo.mp4" },
    ],
    coverImage: {
      src: "/Care%20Ring/prototype.jpg",
      alt: "CareRing ESP32 prototype in its 3D-printed enclosure, with WATER shown on the OLED",
    },
    gallery: [
      {
        src: "/Care%20Ring/The%20event.jpg",
        alt: "Participants and organisers gathered together inside the TinkerSpace event room",
        caption: "The people and workshop behind the CareRing build.",
        width: 1280,
        height: 853,
      },
      {
        src: "/Care%20Ring/prototype.jpg",
        alt: "CareRing ESP32 board, touch sensor and OLED showing WATER on the work table",
        caption: "A touch pattern becomes a request on the OLED.",
        width: 800,
        height: 600,
      },
      {
        src: "/Care%20Ring/care-ring-presentation.jpg",
        alt: "CareRing team members presenting their project and demonstrating the prototype",
        caption: "Sharing our prototype at the hackathon.",
        width: 1280,
        height: 853,
      },
    ],
    story: {
      intro: "A touch-based wearable prototype for asking for everyday help when speaking or reaching for multiple buttons may be difficult.",
      sections: [
        {
          title: "A small vocabulary",
          body: "The prototype uses one touch sensor to recognise a few deliberate gestures. One, two, or three taps map to water, food, and washroom requests; a long press is reserved for an emergency. Four or more taps are ignored.",
        },
        {
          title: "Feedback on both sides",
          body: "The OLED scrolls the selected request so the person using the device can see it registered. A caregiver email carries the request, time, location, and Wi-Fi signal. Messages can be edited on a settings page hosted by the ESP32 and saved in flash.",
        },
        {
          title: "Built to try, not to claim",
          body: "Email delivery runs in the background, retries after failure, and uses a per-gesture cooldown to avoid flooding the inbox. This is a hackathon prototype, not a medical device; it has not been tested with real users.",
        },
      ],
    },
  },
  {
    number: 3, slug: "adaptive-wiper", title: "Adaptive Windshield Wiper System", discipline: "Embedded Systems · Electronics · Hardware Prototyping", kind: "ECE Mini Project", year: "2026",
    client: "Government Engineering College Palakkad · ECE", scope: ["Rain sensing", "PWM motor control", "ESP32"],
    role: "Team mini project",
    colours: { g: "#1E1E1E", k: "#F6F5F4", p: "#F2C230", s: "A" }, plates: [6, 7, 8],
    tagline: "Making the wiper respond to the rain, instead of the other way around.",
    makerNote: "ECE mini project: rain sensor → ESP32 → PWM motor driver, tested on an acrylic windshield rig.",
    coverFit: "cover",
    card: { lane: "Embedded systems · Hardware", context: "2026 · ECE mini project" },
    lede: "An ESP32-based adaptive windshield wiper prototype that detects rainfall intensity with a resistive rain sensor and adjusts wiping speed through PWM motor control.",
    problem: "Conventional windshield wipers generally require the driver to select or adjust the wiping speed according to rainfall conditions. When rainfall changes unexpectedly, the driver may need to interact with the controls while driving.\n\nThis project explores a simple embedded solution that responds to moisture detected on the windshield and automatically adjusts the wiper operation.",
    process: "An ESP32 reads the rain sensor’s analog output on GPIO 34, classifies the reading using fixed thresholds, then issues PWM commands on GPIO 18 to a BTS7960 motor driver. The project firmware uses an additional direction pin (GPIO 19) and a button on GPIO 13 to toggle automatic operation and motor-off mode.",
    stack: ["ESP32", "Resistive rain sensor", "BTS7960", "Varroc AA52 wiper motor", "PWM", "Arduino IDE"],
    outcome: "An experimental academic prototype using an acrylic test surface and manually applied water spray to demonstrate sensor-responsive wiping. It was not installed or tested in a real vehicle.",
    next: "Potential future work includes improved sensor calibration and filtering, motor-position feedback, vehicle-speed and environmental sensing, and eventual vehicle testing.",
    links: [
      { label: "GitHub repository", href: "https://github.com/AVA-NTHIKA14/Mini-Project" },
      { label: "Rain-sensor test recording", href: "https://github.com/AVA-NTHIKA14/Mini-Project/blob/main/rain-sensor-module/Screen%20Recording%202026-03-22%20180759.mp4" },
    ],
    coverImage: {
      src: "/Adaptive%20windshield%20wiper/Project.jpeg",
      alt: "The adaptive windshield wiper prototype: acrylic windshield, moving wiper, motor mount, electronics and laptop",
    },
    gallery: [
      {
        src: "/Adaptive%20windshield%20wiper/simulation.jpeg",
        alt: "Control-side wiring simulation showing the ESP32, rain sensor, push buttons and indicator LED",
        caption: "Control-side wiring simulation; the BTS7960 and motor power stage are not shown here.",
        width: 1408,
        height: 1600,
      },
      {
        src: "/Adaptive%20windshield%20wiper/wokwi-simulation.png",
        alt: "Wokwi simulation of an ESP32 rain sensor and control buttons",
        caption: "An early Wokwi control-input simulation, separate from the physical motor setup.",
        width: 855,
        height: 791,
      },
    ],
  },
  {
    number: 4, slug: "roadsense", title: "RoadSense", discipline: "Product design", kind: "B.Tech major project", year: "2026",
    client: "College major project · RoadLoop", scope: ["Mobile UI", "Sensors", "Citizen–authority loop"],
    role: "Product design and mobile development (in progress)",
    colours: { g: "#D9A21B", k: "#2A1B0A", p: "#F6F5F4", s: "#B5541D" }, plates: [9, 10, 1],
    makerNote: "In progress: a Flutter app and sensor pipeline that turn ride data into verified road-hazard reports.",
    coverFit: "contain",
    card: { lane: "Product design · Mobile", context: "2026 · B.Tech major project" },
    lede: "Crowdsourced road hazard detection using ordinary smartphone sensors — detect, verify, alert, repair, confirm.",
    problem: "Potholes, speed breakers and broken surfaces are inspected manually, slowly and expensively, so hazards often go unreported or unconfirmed after repair.",
    process: "Designing a system that collects accelerometer, gyroscope and GPS readings while people travel, combines reports from multiple riders to improve reliability, and closes the loop between citizens and road authorities with repair confirmation.",
    stack: ["Flutter", "Accelerometer", "Gyroscope", "GPS", "Cloud backend"],
    outcome: "In progress; not yet validated on real roads.",
    next: "Test the motion-to-hazard pipeline across real road conditions and refine the reporting and confirmation flows.",
    links: [{ label: "Repository", href: "https://github.com/AVA-NTHIKA14/Main-Project" }],
  },
  {
    number: 5, slug: "koode-ai", title: "Koode AI", discipline: "AI & accessibility", kind: "Open-source product development", year: "2026",
    client: "Hacktoberfest 2026 · DEV Open Source AI Challenge · Week 3", event: "Hacktoberfest · Slow and Steady", scope: ["Older adult accessibility", "Malayalam voice", "Open-weight AI"],
    role: "Product design and development",
    colours: { g: "#F6F5F4", k: "#1E1E1E", p: "A", s: "#1E4D3A" }, plates: [11, 5, 17],
    tagline: "Always by your side.",
    makerNote: "Voice-first companion for older adults — React + FastAPI, Malayalam speech and open-weight AI.",
    coverFit: "contain",
    card: { lane: "AI & accessibility · Voice", context: "2026 · Open source" },
    lede: "A voice-first companion designed to help older adults manage everyday reminders, understand confusing messages and stay connected with family through accessible technology and open-weight AI.",
    problem: "Small text, layered navigation and unfamiliar interface patterns can make everyday phone tasks harder for some older adults. Koode AI explores whether familiar language, voice and clearer visual actions can make those tasks feel more approachable. This was a product exploration, not a clinical study or formal user-research programme.",
    process: "Built a React, TypeScript and Vite frontend with a FastAPI backend. Sarvam AI Saaras v4 transcribes recorded speech in the cloud; the configured Gemma 2 model runs through an Ollama host to interpret requests and explain text. Pydantic schemas structure backend responses, while reminders, contacts and preferences are stored in browser LocalStorage.",
    stack: ["React 18", "TypeScript", "Vite", "Tailwind CSS", "FastAPI", "Pydantic v2", "Sarvam AI Saaras v4", "Gemma 2 via Ollama", "Browser LocalStorage", "PWA"],
    outcome: "An open-source prototype with a voice-and-text assistant, reminder management, message explanation, family contacts, adjustable text size and a PWA shell. Its AI features depend on configured services; it is not a medical device or a substitute for professional advice.",
    next: "Continue improving reliability and accessible interaction, then evaluate the experience with older adults rather than assuming the design works for them.",
    links: [
      { label: "GitHub repository", href: "https://github.com/AVA-NTHIKA14/Koode-AI" },
      { label: "DEV article", href: "https://dev.to/avanthika14/koode-ai-4j5a" },
    ],
    coverImage: {
      src: "/Koode%20AI/https___dev-to-uploads.s3.us-east-2.amazonaws.com_uploads_articles_s8ervs0mp40khwn0m902.webp",
      alt: "Authentic Koode AI dashboard screenshot with a warm cream background, emerald greeting panel, large Talk to Koode and Add Reminder actions, and family contact shortcuts.",
    },
    gallery: [
      {
        src: "/Koode%20AI/https___dev-to-uploads.s3.us-east-2.amazonaws.com_uploads_articles_s8ervs0mp40khwn0m902.webp",
        alt: "Koode AI dashboard crop showing large voice and reminder actions and quick family contact buttons.",
        caption: "Dashboard preview from the DEV article.",
        width: 1000,
        height: 420,
      },
    ],
    story: {
      intro: "Technology should feel like someone is there to help. Koode AI explores how voice, readable interfaces and a little less friction might make everyday digital tasks more approachable.",
      sections: [],
    },
  },
  {
    number: 6, slug: "ece-connect", title: "ECE Connect", discipline: "Product design", kind: "Department portal", year: "2026",
    client: "GEC Sreekrishnapuram, Palakkad · ECE", scope: ["Public wall", "Welfare vault", "Status tracking"],
    role: "Design and full-stack development",
    colours: { g: "A", k: "#1E1E1E", p: "#F6F5F4", s: "#6E1423" }, plates: [6, 7, 2],
    lede: "A student grievance and facility portal for the ECE department: a transparent public wall for lab and classroom issues, plus a confidential welfare vault.",
    problem: "Department facility complaints and sensitive student welfare matters had no clear, accountable path or visible status.",
    process: "Built a dual-stream web app: a public complaint wall with category filters, “+1 Affects Me” upvoting, threaded observations and a four-stage stepper from Reported to Resolved, alongside a separate confidential channel for academic and welfare concerns.",
    stack: ["JavaScript", "React", "Responsive CSS", "Web deployment"],
    outcome: "Live for the department, giving routine facility issues a visible queue while keeping sensitive reports private.",
    links: [
      { label: "Repository", href: "https://github.com/AVA-NTHIKA14/ECE-Connect" },
      { label: "Live project", href: "https://ece-connect.vercel.app" },
    ],
  },
  {
    number: 7, slug: "changayi", title: "Changayi", discipline: "AI & systems", kind: "Android app", year: "2026",
    client: "Personal build · ചങ്ങായി", scope: ["Emotion analysis", "Empathetic replies", "Music therapy"],
    role: "Android development",
    colours: { g: "#F2B8B0", k: "#3B1F1A", p: "#1E4D3A", s: "#F6F5F4" }, plates: [14, 13, 10],
    lede: "Changayi (ചങ്ങായി) — a companion that listens to what you wrote, responds to the emotion it reads, and offers music when you need a pause.",
    problem: "Mental well-being is often overlooked; sometimes you want a non-judgemental place to put feelings into words.",
    process: "Built an Android app in Java and XML with OkHttp calls to the Groq API for emotion analysis, mood-tailored responses with regeneration, and a musical healing space.",
    stack: ["Java", "Android Studio", "Groq API", "OkHttp", "XML UI"],
    outcome: "A working Android prototype; UI refinement remains on the list.",
    next: "Improve the interface and response handling before wider sharing.",
    links: [{ label: "Repository", href: "https://github.com/AVA-NTHIKA14/Changayi" }],
  },
  {
    number: 8, slug: "inclusive-checker", title: "Inclusive Checker", discipline: "Product design", kind: "Accessibility tool", year: "2025",
    client: "GEC Palakkad · individual project", scope: ["Text analysis", "Suggestions", "Context modes"],
    role: "Design and development",
    colours: { g: "#15171C", k: "#F6F5F4", p: "#B9A8E0", s: "#8C1D33" }, plates: [4, 2, 8],
    lede: "An AI writing tool that flags biased or exclusionary wording and suggests contextual, inclusive alternatives.",
    problem: "Job descriptions, documentation and public copy often carry gender bias, ableist terms or exclusionary phrasing unintentionally.",
    process: "Built a React, TypeScript and Tailwind web app with context-aware modes for general, job and academic text, letting reviewers accept individual replacements or apply all suggestions at once.",
    stack: ["TypeScript", "React", "Tailwind CSS", "Vite"],
    outcome: "A working web application hosted for use and feedback.",
    links: [
      { label: "Repository", href: "https://github.com/AVA-NTHIKA14/inclusive-checker" },
      { label: "Live project", href: "https://inclusive-checker-b3lh.vercel.app/" },
    ],
  },
  {
    number: 9, slug: "altaware", title: "ALTaware", discipline: "Frontend", kind: "Browser extension", year: "2025",
    client: "Forked from DiyaBetcy/AltAware", scope: ["DOM audit", "Gemini AI", "Alt text"],
    role: "Extension development and accessibility work",
    colours: { g: "#1E4D3A", k: "#0B1F17", p: "#F2C230", s: "#F6F5F4" }, plates: [13, 1, 9],
    lede: "A Chrome extension that Finds images missing alt text and generates descriptions with Gemini AI for screen readers.",
    problem: "Images without alt text silently exclude people using screen readers, and fixing them one by one across a page is tedious.",
    process: "Worked from the open-source AltAware extension: scan the DOM for images without alt attributes, send them to Gemini AI for descriptions, insert the generated text and highlight what was fixed.",
    stack: ["JavaScript", "Chrome Extensions API", "Gemini AI"],
    outcome: "An accessible-web experiment exploring where AI assistance is genuinely helpful.",
    links: [{ label: "Repository", href: "https://github.com/AVA-NTHIKA14/ALTaware" }],
  },
  {
    number: 10, slug: "kerala-districts", title: "Kerala Districts", discipline: "Frontend", kind: "Interactive gallery", year: "2026",
    client: "Personal build", scope: ["14 districts", "Search", "Region filters"],
    role: "Design and front-end",
    colours: { g: "#F6F5F4", k: "#1E1E1E", p: "#3C6EB4", s: "#BFC7D2" }, plates: [12, 2, 17],
    lede: "A small gallery of all 14 districts of Kerala, each represented through a landmark, cultural feature or destination.",
    problem: "A state as varied as Kerala deserves a simple, browsable way to explore its places rather than a static list.",
    process: "Built a vanilla HTML, CSS and JavaScript gallery with name and landmark search, regional filters, an information modal and a random-district button.",
    stack: ["HTML", "CSS", "JavaScript"],
    outcome: "A responsive gallery that turned into a reference for calm, content-first layouts.",
    links: [{ label: "Repository", href: "https://github.com/AVA-NTHIKA14/Kerala-Districts" }],
  },
  {
    number: 11, slug: "orbitual", title: "ORBITUAL", discipline: "Frontend", kind: "NASA Space Apps Challenge '25", year: "2025",
    client: "NASA Space Apps Challenge 2025", scope: ["Risk scores", "Forecast UI", "Earth data"],
    role: "Front-end and data integration",
    colours: { g: "#C9D3D6", k: "#1A2226", p: "#F6F5F4", s: "#5A7A8A" }, plates: [15, 7, 3],
    lede: "Personalized outdoor risk intelligence: activity-specific heat, wind, rain and comfort scores from NASA Earth data and local forecasts.",
    problem: "Outdoor plans often ignore how personal context and local conditions combine into real risk.",
    process: "Combined NASA POWER seven-day historical context with OpenWeatherMap three-day forecasts and a simple user profile, presented as visual meters and actionable recommendations in React.",
    stack: ["React", "NASA POWER API", "OpenWeatherMap", "Axios"],
    outcome: "A working challenge submission demonstrating usable climate data.",
    links: [{ label: "Repository", href: "https://github.com/AVA-NTHIKA14/orbitual" }],
  },
  {
    number: 12, slug: "desktop-portfolio", title: "Desktop Portfolio", discipline: "Frontend", kind: "Self-initiated", year: "2026",
    client: "Own site", scope: ["Design", "Frontend", "Interaction"],
    role: "Design and development",
    colours: { g: "#F2C230", k: "#1E1E1E", p: "A", s: "#F6F5F4" }, plates: [6, 17, 10],
    lede: "A desktop metaphor for my own portfolio: system panel, launcher, dock, one active window at a time, sketchbook and a safe little terminal.",
    problem: "A plain list of links felt like a cv, not like the way I actually work across design, code and hardware.",
    process: "Built a Next.js and TypeScript desktop with apps for Work, About, How I Work, Sketchbook, Resume, Education, Contact and a portfolio Terminal, adapting to full-screen windows on mobile.",
    stack: ["Next.js", "React", "TypeScript", "Tailwind CSS", "GSAP"],
    outcome: "Live and evolving — a place where the work and the experiments can sit together.",
    links: [
      { label: "Repository", href: "https://github.com/AVA-NTHIKA14/avanthikaks" },
      { label: "Live project", href: "https://avanthikaks.vercel.app" },
    ],
  },
  {
    number: 13, slug: "quillora", title: "Quillora", discipline: "Frontend", kind: "Full-stack blog", year: "2026",
    client: "Personal build", scope: ["Auth", "Dashboard", "Content"],
    role: "Design and full-stack development",
    colours: { g: "#9CC4E4", k: "#10233A", p: "#F6F5F4", s: "#3C6EB4" }, plates: [3, 2, 5],
    lede: "A full-stack blogging platform with authentication, a creator dashboard and dynamic content rendering.",
    problem: "An exercise in putting together the whole path from writing and managing posts to publishing them cleanly.",
    process: "Built on Next.js App Router with Clerk authentication, API routes and a minimal reading interface, deployed to Vercel.",
    stack: ["Next.js", "TypeScript", "Clerk", "API routes"],
    outcome: "A deployed, working publishing platform.",
    links: [
      { label: "Repository", href: "https://github.com/AVA-NTHIKA14/Quillora-Blog-App" },
      { label: "Live project", href: "https://quillora-blog-app.vercel.app" },
    ],
  },
  {
    number: 14, slug: "bouncing-balls-arcade", title: "Bouncing Balls Arcade", discipline: "Interaction", kind: "Browser toy", year: "2026",
    client: "Personal build", scope: ["Canvas", "Keyboard", "Accessibility"],
    role: "Design and code",
    colours: { g: "#3C6EB4", k: "#142844", p: "#F6F5F4", s: "#9CC4E4" }, plates: [13, 1, 8],
    lede: "A one-minute browser game: move the circle with arrow keys, catch bouncing balls, avoid the green aliens.",
    problem: "A small playground for animation, scoring and making a game genuinely keyboard-accessible.",
    process: "Built a static HTML, CSS and JavaScript arena with twelve balls and three aliens, live score and best score in local storage, pause and reset, focus styles and screen-reader score announcements.",
    stack: ["HTML", "CSS", "JavaScript", "Web Audio"],
    outcome: "A playful, accessible study in game feel.",
    links: [
      { label: "Repository", href: "https://github.com/AVA-NTHIKA14/Bouncing-Balls-Arcade" },
      { label: "Play", href: "https://ava-nthika14.github.io/Bouncing-Balls-Arcade/" },
    ],
  },
  {
    number: 15, slug: "animation-sequence", title: "Animation Sequence", discipline: "Interaction", kind: "Learning study", year: "2026",
    client: "MDN JavaScript challenge", scope: ["Timing", "Sequencing", "Motion"],
    role: "Experimentation",
    colours: { g: "#B9A8E0", k: "#1D1338", p: "#1E1E1E", s: "#F6F5F4" }, plates: [16, 15, 7],
    lede: "A short animation sequence inspired by the Ranga intro from Aavesham (2024), built while learning how to sequence motion in JavaScript.",
    problem: "Learning timed animation is easier when the reference has real personality and pacing.",
    process: "Followed the MDN sequencing challenge and rebuilt the beats as a small JavaScript animation study.",
    stack: ["JavaScript", "CSS animation"],
    outcome: "A tiny, joyful exercise in timing and sequence.",
    links: [{ label: "Repository", href: "https://github.com/AVA-NTHIKA14/Animation-Sequence" }],
  },
  {
    number: 16, slug: "silly-story-generator", title: "Silly Story Generator", discipline: "Frontend", kind: "Learning project", year: "2025",
    client: "MDN Learn Web Development · µLearn", scope: ["DOM", "Randomisation", "Units"],
    role: "Front-end development",
    colours: { g: "#A9B8A0", k: "#1C2A1E", p: "#F6F5F4", s: "#1E4D3A" }, plates: [0, 15, 14],
    lede: "A playful story generator with custom character names and US/UK unit conversion — an early step into JavaScript.",
    problem: "A friendly first project to practise variables, arrays, string manipulation and DOM events.",
    process: "Implemented the MDN Silly Story Generator challenge in HTML, CSS and vanilla JavaScript, with custom names and locale-based units.",
    stack: ["HTML", "CSS", "JavaScript"],
    outcome: "A small live page and the foundation for everything that followed.",
    links: [
      { label: "Repository", href: "https://github.com/AVA-NTHIKA14/silly-story-generator" },
      { label: "Live project", href: "https://ava-nthika14.github.io/silly-story-generator/" },
    ],
  },
  {
    number: 17, slug: "elevator-control-system", title: "Elevator Control System",
    discipline: "Embedded Systems", kind: "Academic Micro Project", year: "Academic project",
    client: "Government Engineering College Palakkad · ECE",
    scope: ["Microcontroller programming", "Trainer-board testing"],
    role: "Team project · my work focused primarily on coding and verification",
    colours: { g: "#D9E1E7", k: "#1E1E1E", p: "#F6F5F4", s: "#54758A" }, plates: [17, 6, 0],
    tagline: "Understanding the logic behind a lift, one floor at a time.",
    lede: "Exploring the basic logic of elevator operation through programming, simulation and hands-on testing with an elevator trainer board.",
    problem: "Elevators are part of everyday life, but their operation depends on inputs, control logic and outputs working together. This academic micro project was a way to explore that basic sequence on a trainer board.",
    process: "We studied the fundamental operation of a lift, wrote a program to represent the expected behaviour, and checked the program on an elevator trainer board.",
    stack: ["Elevator trainer board", "Microcontroller programming"],
    outcome: "A small hands-on learning exercise focused on writing the control program and observing its behaviour on the trainer board. No performance measurements or detailed test results are available to report.",
    next: "Add the original program and project photographs to document the exact inputs, outputs and testing sequence.",
  },
  {
    number: 18, slug: "fairspell", title: "FairSpell", discipline: "AI · inclusive design · accessibility", kind: "Inclusive language tool", year: "2026",
    client: "Independent product engineering",
    scope: ["Inclusive language", "Contextual analysis", "Accessible writing"],
    role: "Product engineering and inclusive-design exploration",
    colours: { g: "#f5f3ed", k: "#292b28", p: "#fbfaf7", s: "#42715b" }, plates: [12, 6, 10],
    tagline: "Words matter. Make every word count.",
    makerNote: "Inclusive language checker — client-side rules plus debounced AI review, with context and alternatives kept visible.",
    coverFit: "contain",
    card: { lane: "Inclusive design · AI", context: "2026 · Independent" },
    lede: "An AI-assisted inclusive language checker that helps identify potentially biased wording, understand its context and explore more thoughtful alternatives.",
    problem: "Writing can carry assumptions about gender, age, disability, culture and identity. Spotting potentially exclusionary wording is not always straightforward, because the same phrase can mean different things in different contexts.",
    process: "FairSpell pairs immediate client-side rule matching with a debounced Gemini review. The editor highlights possible concerns; context and audience guide analysis; issue cards explain the rationale and offer alternatives for the writer to review, apply, dismiss or add to a personal allowlist.",
    stack: ["React 19", "TypeScript", "Vite", "Tailwind CSS", "Node.js", "Express", "Google Gemini API", "Firebase Authentication", "Cloud Firestore"],
    outcome: "A writing-support tool that makes potential concerns and recommendations visible while leaving the final wording with the writer. Gemini analysis sends draft text to the configured external provider; the browser content script is local-rules-only.",
    next: "Keep refining false-positive handling and contextual explanations, and evaluate the guidance with a broader range of writers without treating the score as an objective measure of inclusion.",
    links: [{ label: "GitHub repository", href: "https://github.com/AVA-NTHIKA14/FairSpell" }],
    coverImage: {
      src: "/Fairspell.png",
      alt: "FairSpell writing workspace showing a draft in the editor with highlighted language concerns beside an analysis panel.",
    },
    gallery: [{
      src: "/Fairspell.png",
      alt: "FairSpell editor and analysis interface with highlighted draft text and contextual recommendations.",
      caption: "FairSpell writing workspace · authentic application screenshot supplied with the project.",
      width: 1318,
      height: 684,
    }],
    story: { intro: "A writing tool does more than correct text. It also influences how people understand the words they choose.", sections: [] },
  },
];

/** The six builds that lead the home page and ride on the globe. */
export const SELECTED_SLUGS = ["lsg-track", "care-ring", "adaptive-wiper", "roadsense", "koode-ai", "fairspell"] as const;
export const SELECTED_PROJECTS: Project[] = SELECTED_SLUGS
  .map((slug) => PROJECTS.find((p) => p.slug === slug))
  .filter((p): p is Project => Boolean(p));
export const SELECTED_PLATE_COUNT = SELECTED_PROJECTS.length * 3;
/** Everything else stays in the archive list. */
export const ARCHIVE_PROJECTS: Project[] = PROJECTS.filter((p) => !SELECTED_SLUGS.some((slug) => slug === p.slug));

/** The route I try to follow from a messy question to something that works. */
export const PROCESS = [
  { step: "01", name: "Listen", text: "Talk to the person who feels the friction; watch what they actually do." },
  { step: "02", name: "Frame", text: "Turn the mess into one clear problem and the smallest useful flow." },
  { step: "03", name: "Sketch", text: "Wireframe, prototype in Figma, test the wording before the code." },
  { step: "04", name: "Build", text: "React and TypeScript frontend; ESP32 and sensors when it leaves the screen." },
  { step: "05", name: "Test", text: "Put it on a real desk, bench or phone; fix what breaks." },
] as const;

export const PRACTICE = [
  { count: "05", name: "UI/UX & product design", text: "Talking to the people who will actually use the thing, framing the problem, then shaping flows, usability and interfaces in Figma until the complicated part feels obvious.", services: ["Research", "User flows", "Interface design", "Usability", "Design systems"], project: 1 },
  { count: "05", name: "Frontend", text: "Building what I draw: responsive React and Next.js interfaces with careful motion, clean type and performance that holds up on an ordinary phone.", services: ["React", "Next.js", "TypeScript", "CSS", "Interaction"], project: 6 },
  { count: "03", name: "Embedded", text: "Prototypes that leave the screen: ESP32 boards, rain and touch sensors, PWM drivers and honest bench tests before anything claims to work.", services: ["ESP32", "Sensors", "PWM", "Touch input", "Bench testing"], project: 2 },
  { count: "03", name: "AI & systems", text: "Voice and language tools that fit real workflows — Malayalam speech, local models and small backends wired together without the hype.", services: ["FastAPI", "Ollama", "Sarvam AI", "Groq", "Geospatial"], project: 5 },
];

/** Grounded "now & next" rows in place of invented awards. */
export const NOW: { year: string; label: string; rank: string; project?: number }[] = [
  { year: "2027", label: "B.Tech ECE", rank: "Final year · GEC Palakkad" },
  { year: "2026", label: "Panangad Panchayat", rank: "Field test · LSG Track", project: 1 },
  { year: "2026", label: "Impact Lab Hackathon", rank: "Claude Community Calicut · CareRing", project: 2 },
  { year: "2025", label: "NASA Space Apps", rank: "ORBITUAL challenge submission", project: 11 },
  { year: "2025", label: "µLearn", rank: "Community & learning" },
  { year: "Now", label: "Open to work", rank: "Early-career & internships" },
];

export const TOOLS = [
  "Figma", "React", "TypeScript", "Next.js", "ESP32",
  "Leaflet", "Firebase", "Flutter", "FastAPI", "Ollama", "Sarvam AI",
];

export const pad2 = (n: number) => String(n).padStart(2, "0");
export const projectLabel = (n: number) => `No. ${pad2(n)} / ${PROJECTS.length}`;
export const getProjectBySlug = (slug: string) => PROJECTS.find((project) => project.slug === slug);
