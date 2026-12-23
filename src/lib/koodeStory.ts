export const KOODE_EXPERIENCES = [
  {
    number: "01",
    title: "Talk to Koode",
    lead: "A voice-first assistant, with typing as another way in.",
    body: "The user records a short request in Malayalam or English. Sarvam AI Saaras v4 transcribes it to text, which is placed back into an editable field before the assistant request is sent. Gemma 2 can return a reminder intent, a question, a message-explanation request or a clarification prompt.",
    note: "Speech transcription uses a cloud API; text requests can be entered directly.",
  },
  {
    number: "02",
    title: "Remember the little things",
    lead: "Small routines, made visible and easier to check.",
    body: "Reminders include categories for medicine, doctor visits, calls, water and general tasks. People can mark a reminder complete, and the local record stores a completion timestamp such as “Done at 8:15 PM.” That is a confirmation cue, not a medication-safety guarantee.",
    note: "Reminder records are stored in browser LocalStorage.",
  },
  {
    number: "03",
    title: "Help me understand",
    lead: "A calmer way to read a complicated message.",
    body: "The explainer returns a simple summary, key details, action items and safety flags. It is AI-assisted text explanation—not a guaranteed scam detector, and not professional financial, legal or medical advice.",
    note: "AI explanation requires the configured backend and Ollama model.",
  },
  {
    number: "04",
    title: "Stay connected",
    lead: "Make it simpler to reach someone trusted.",
    body: "Saved contacts can be called directly or opened in WhatsApp with a prepared help message. The dashboard SOS flow asks for confirmation, then initiates a phone call and opens a WhatsApp message. It does not contact emergency services.",
    note: "Phone and WhatsApp hand off to the user’s device and apps.",
  },
];

export const KOODE_ACCESSIBILITY_PRINCIPLES = [
  ["Readable by default", "The app’s base type size is 18px, with larger 20px and 22px settings. High-contrast text and clear hierarchy support easier scanning."],
  ["Actions with room", "Prominent labelled actions, a large microphone control and generous spacing reduce reliance on small icons or precision taps."],
  ["Familiar ways to interact", "Voice and text input, read-aloud responses, and Malayalam / English flows give people more than one way to complete a task."],
  ["Reassurance before change", "Assistant-created reminders are shown for review; missing details prompt clarification, and saving requires an explicit confirmation."],
];

export const KOODE_BUILD_DETAILS = [
  ["Voice capture", "MediaRecorder-based audio capture, a 30-second limit, status feedback, transcript review and recoverable error messages."],
  ["Structured AI responses", "The backend asks Ollama for JSON, parses assistant intent, and validates the response with Pydantic models before returning it."],
  ["Readable feedback", "Adjustable text scale, browser SpeechSynthesis, clear confirmations and optional haptic feedback use browser capabilities where available."],
  ["Installable shell", "A web manifest and service worker support installation and cached app resources. Backend `/api/` requests are explicitly not intercepted by the service worker."],
];

export const KOODE_UI_LANGUAGES = ["English", "മലയാളം", "Español", "Français", "Deutsch", "Português", "Italiano", "العربية", "中文", "日本語"];

export const KOODE_LIMITATIONS = [
  ["AI depends on services", "Gemma reasoning needs an available Ollama host. Sarvam transcription needs network access and a configured API key."],
  ["Personal data is local, not encrypted by this feature", "Settings, reminders and contacts are kept in browser LocalStorage. The repository does not claim encryption or a security certification."],
  ["Not fully offline", "Manual reminder and contact workflows can use locally stored data, and cached app resources can open offline. Speech and AI endpoints need their services; API requests are not cached."],
  ["Language coverage varies by feature", "The interface offers ten language options. The showcased voice and assistant experience is centered on Malayalam and English; this does not mean every AI flow is fully translated into all ten."],
  ["Not a healthcare or emergency service", "The product is a personal prototype. It does not diagnose, provide reliable medical advice, guarantee medication safety, detect scams with certainty or call emergency services."],
  ["Not yet validated with older adults", "The project materials do not establish formal usability testing or clinical validation. The accessibility decisions are design intentions that still need evaluation with the people they aim to serve."],
];
