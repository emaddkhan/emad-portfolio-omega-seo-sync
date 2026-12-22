import { PROJECTS, type ProjectTypeValue } from "../data/portfolio";

export type ChatLanguage = "en" | "ur";

export type EstimateProjectKind = "landing" | "business" | "webapp" | "ecommerce";
export type EstimateScale = "small" | "medium" | "large";
export type EstimateUrgency = "standard" | "fast" | "flexible";

export type EstimateStep =
  | "idle"
  | "projectType"
  | "scale"
  | "extras"
  | "urgency"
  | "leadCapture"
  | "summary";

export interface EstimateData {
  projectKind?: EstimateProjectKind;
  isDashboard?: boolean;
  scale?: EstimateScale;
  scaleLabel?: string;
  extras?: string[];
  extrasAnswered?: boolean;
  urgency?: EstimateUrgency;
  urgencyLabel?: string;
  rangeMinPkr?: number;
  rangeMaxPkr?: number;
  timelineText?: string;
  name?: string;
  email?: string;
  details?: string;
}

export interface ConversationState {
  lang: ChatLanguage;
  estimateStep: EstimateStep;
  estimatePaused: boolean;
  estimate: EstimateData;
}

export interface LeadSummary {
  name: string;
  email: string;
  projectLabel: string;
  projectTypeValue: ProjectTypeValue;
  scaleLabel: string;
  extrasLabel: string;
  urgencyLabel: string;
  estimatedRangePkr: string;
  estimatedTimeline: string;
  details: string;
  suggestedBudget: string;
  suggestedTimeline: string;
  formattedText: string;
}

export interface AssistantAction {
  label: string;
  type:
    | "quick-reply"
    | "start-estimate"
    | "continue-estimate"
    | "open-project"
    | "jump-section"
    | "prefill-contact"
    | "open-url";
  payload?: string;
  projectType?: ProjectTypeValue;
  budget?: string;
  timeline?: string;
  note?: string;
  name?: string;
  email?: string;
  tone?: "coral" | "green" | "primary";
}

export interface AssistantResponse {
  text: string;
  actions?: AssistantAction[];
  leadSummary?: LeadSummary;
  nextState: ConversationState;
}

export const INITIAL_CONVERSATION_STATE: ConversationState = {
  lang: "en",
  estimateStep: "idle",
  estimatePaused: false,
  estimate: {},
};

const CONTACT_EMAIL = "emadkhan.yousufzai@gmail.com";
const LINKEDIN_URL = "https://www.linkedin.com/in/emaddkhan/";
const GITHUB_URL = "https://github.com/emaddkhan";

const ROMAN_URDU_MARKERS =
  /\b(salam|assalam|assalamu|walaikum|aoa|kya|kia|kaise|kesay|kese|kitna|kitne|kitni|paisay|paise|kharcha|banao|banwana|banwani|banwana|banwa|chahiye|chahye|chahie|chaiye|mujhe|mujh|mera|meri|mere|aap|apka|apki|apke|tum|tumhara|tumhari|bhai|yaar|yar|haan|han|ji|jee|nahi|nai|nhi|shukriya|shukria|meherbani|waqt|din|hafte|haftay|mahina|mahine|jaldi|foran|fouri|kaam|kahan|kaha|karna|karni|karo|karwao|batao|batayein|bataye|batado|bata\s?do|theek|thik|sahi|bilkul|zaroor|zaroori|raabta|rabta|samajh|aur|lekin|magar|agar|phir|abhi|zyada|ziada|bohat|bahut|thora|chota|choti|bara|bari|bada|badi|mein|hain|hai|hota|hoti|hoga|hogi|sakte|sakta|sakti|rahe|raha|rahi|dekhna|dikhao|dikha|lagay|lagega|lagegi|milega|milegi|bhej|bhejo|naam|zarurat|dukaan|karachi\s+mein|rupay|rupees|hazar|lakh)\b/i;

const CLEAR_ENGLISH_MARKERS =
  /\b(hello|hi|hey|what|how much|pricing|price|cost|quote|estimate|timeline|projects?|portfolio|skills?|stack|services?|available|availability|freelance|internship|contact|email|background|university|experience|looking for|need a|want to|can you|do you|tell me|show me|about you|who are you|thanks|thank you|landing page|business website|web app|dashboard|e-?commerce|standard|flexible|urgent)\b/i;

export function detectLanguage(input: string, previousLang: ChatLanguage): ChatLanguage {
  if (ROMAN_URDU_MARKERS.test(input)) {
    return "ur";
  }
  if (CLEAR_ENGLISH_MARKERS.test(input)) {
    return "en";
  }
  return previousLang;
}

export function getDefaultQuickActions(lang: ChatLanguage): AssistantAction[] {
  if (lang === "ur") {
    return [
      { label: "Estimate lein", type: "start-estimate", tone: "primary" },
      { label: "Projects dikhao", type: "quick-reply", payload: "Apne projects dikhao", tone: "green" },
      { label: "Pricing", type: "quick-reply", payload: "Pricing kya hai?", tone: "coral" },
      { label: "Contact", type: "quick-reply", payload: "Aap se contact kaise karun?", tone: "green" },
    ];
  }
  return [
    { label: "Get an estimate", type: "start-estimate", tone: "primary" },
    { label: "See projects", type: "quick-reply", payload: "Show me your projects", tone: "green" },
    { label: "Pricing", type: "quick-reply", payload: "What is your pricing?", tone: "coral" },
    { label: "Contact", type: "quick-reply", payload: "How can I contact you?", tone: "green" },
  ];
}

function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString("en-PK")}`;
}

function getProjectKindLabel(
  kind: EstimateProjectKind,
  lang: ChatLanguage,
  isDashboard?: boolean
): string {
  if (lang === "ur") {
    switch (kind) {
      case "landing":
        return "Landing Page";
      case "business":
        return "Business Website";
      case "ecommerce":
        return "E-Commerce Website";
      case "webapp":
        return isDashboard ? "Dashboard / Admin Panel" : "Web App / Dashboard";
    }
  }
  switch (kind) {
    case "landing":
      return "Landing Page";
    case "business":
      return "Business Website";
    case "ecommerce":
      return "E-Commerce Website";
    case "webapp":
      return isDashboard ? "Dashboard / Admin Panel" : "Web App / Dashboard";
  }
}

function mapKindToProjectType(
  kind: EstimateProjectKind,
  isDashboard?: boolean
): ProjectTypeValue {
  if (kind === "landing" || kind === "business") return "website";
  if (kind === "webapp" && isDashboard) return "dashboard";
  return "webapp";
}

function computeEstimate(
  data: EstimateData,
  lang: ChatLanguage
): { minPkr: number; maxPkr: number; timelineText: string; suggestedBudget: string; suggestedTimeline: string } {
  const kind = data.projectKind ?? "business";
  const scale = data.scale ?? "medium";
  const extrasCount = (data.extras ?? []).length;
  const urgency = data.urgency ?? "standard";

  // Base ranges strictly matching Emad's PKR pricing guide
  const bands: Record<EstimateProjectKind, { min: number; max: number }> = {
    landing: { min: 25000, max: 45000 },
    business: { min: 45000, max: 90000 },
    ecommerce: { min: 70000, max: 150000 },
    webapp: { min: 90000, max: 200000 },
  };

  const band = bands[kind];
  const span = band.max - band.min;

  // Score 0..1 within the band based on scale, extras, and urgency
  let score = 0.25;
  if (scale === "small") score = 0.1;
  else if (scale === "medium") score = 0.42;
  else if (scale === "large") score = 0.72;

  score += Math.min(extrasCount, 4) * 0.08;
  if (urgency === "fast") score += 0.14;
  if (urgency === "flexible") score -= 0.05;

  const clamped = Math.max(0.05, Math.min(0.88, score));
  const rawCenter = band.min + span * clamped;
  const halfWindow = Math.max(5000, Math.round((span * 0.22) / 5000) * 5000);

  let minPkr = Math.round((rawCenter - halfWindow) / 5000) * 5000;
  let maxPkr = Math.round((rawCenter + halfWindow) / 5000) * 5000;

  if (minPkr < band.min) minPkr = band.min;
  if (maxPkr > band.max) maxPkr = band.max;
  if (maxPkr - minPkr < 10000) {
    maxPkr = Math.min(band.max, minPkr + 10000);
    if (maxPkr - minPkr < 10000) {
      minPkr = Math.max(band.min, maxPkr - 10000);
    }
  }

  let timelineText: string;
  if (lang === "ur") {
    if (kind === "landing") {
      timelineText = urgency === "fast" ? "taqreeban 4–7 din" : "taqreeban 1 hafta";
    } else if (kind === "business") {
      timelineText = urgency === "fast" ? "taqreeban 1 hafta" : "1–2 haftay";
    } else if (kind === "ecommerce") {
      timelineText = urgency === "fast" ? "taqreeban 2 haftay" : "2–3 haftay";
    } else {
      timelineText = scale === "large" ? "3–4+ haftay (scope par depend karta hai)" : "2–4+ haftay (scope par depend karta hai)";
    }
  } else {
    if (kind === "landing") {
      timelineText = urgency === "fast" ? "around 4–7 days" : "about 1 week";
    } else if (kind === "business") {
      timelineText = urgency === "fast" ? "around 1 week" : "1–2 weeks";
    } else if (kind === "ecommerce") {
      timelineText = urgency === "fast" ? "around 2 weeks" : "2–3 weeks";
    } else {
      timelineText = scale === "large" ? "3–4+ weeks depending on scope" : "2–4+ weeks depending on scope";
    }
  }

  const suggestedBudget = maxPkr >= 140000 ? "500-1500" : "under-500";
  const suggestedTimeline =
    urgency === "fast" ? "immediate" : urgency === "flexible" ? "flexible" : "this-month";

  return { minPkr, maxPkr, timelineText, suggestedBudget, suggestedTimeline };
}

export function buildLeadSummary(
  estimate: EstimateData,
  lang: ChatLanguage
): LeadSummary {
  const kind = estimate.projectKind ?? "business";
  const computed = computeEstimate(estimate, lang);
  const minPkr = estimate.rangeMinPkr ?? computed.minPkr;
  const maxPkr = estimate.rangeMaxPkr ?? computed.maxPkr;
  const projectLabel = getProjectKindLabel(kind, lang, estimate.isDashboard);
  const scaleLabel =
    estimate.scaleLabel ||
    (estimate.scale === "small"
      ? "Small"
      : estimate.scale === "large"
        ? "Large"
        : "Medium");
  const extrasLabel =
    estimate.extras && estimate.extras.length > 0
      ? estimate.extras.join(", ")
      : lang === "ur"
        ? "Standard / koi khaas extra nahi"
        : "Standard / no extras";
  const urgencyLabel =
    estimate.urgencyLabel ||
    (estimate.urgency === "fast"
      ? lang === "ur"
        ? "Jaldi / Urgent"
        : "Urgent / Fast-track"
      : estimate.urgency === "flexible"
        ? lang === "ur"
          ? "Flexible"
          : "Flexible"
        : lang === "ur"
          ? "Standard timeline"
          : "Standard timeline");
  const estimatedRangePkr = `${formatPkr(minPkr)} – ${formatPkr(maxPkr)} (rough estimate)`;
  const estimatedTimeline = estimate.timelineText ?? computed.timelineText;
  const name = (estimate.name ?? "").trim();
  const email = (estimate.email ?? "").trim();
  const details = (estimate.details ?? "").trim();

  const formattedText = [
    `Name: ${name || "Not provided"}`,
    `Email: ${email || "Not provided"}`,
    `Project Type: ${projectLabel}`,
    `Scale / Size: ${scaleLabel}`,
    `Extras: ${extrasLabel}`,
    `Speed / Urgency: ${urgencyLabel}`,
    `Rough Estimate: ${estimatedRangePkr}`,
    `Typical Timeline: ${estimatedTimeline}`,
    `Project Notes: ${details || "To be discussed"}`,
  ].join("\n");

  return {
    name,
    email,
    projectLabel,
    projectTypeValue: mapKindToProjectType(kind, estimate.isDashboard),
    scaleLabel,
    extrasLabel,
    urgencyLabel,
    estimatedRangePkr,
    estimatedTimeline,
    details,
    suggestedBudget: computed.suggestedBudget,
    suggestedTimeline: computed.suggestedTimeline,
    formattedText,
  };
}

function extractEstimateSlots(
  input: string,
  currentStep: EstimateStep,
  lang: ChatLanguage
): { patch: Partial<EstimateData>; matchedAny: boolean } {
  const text = input.trim();
  const lower = text.toLowerCase();
  const patch: Partial<EstimateData> = {};
  let matchedAny = false;

  // 1. Project kind
  if (/\b(e-?commerce|online\s*store|online\s*shop|shop|store|cart|checkout|dukaan|products?\s*sell|sell\s*products?)\b/i.test(lower)) {
    patch.projectKind = "ecommerce";
    matchedAny = true;
  } else if (
    /\b(web\s*app|webapp|dashboard|admin\s*panel|portal|saas|hrms|crm|management\s*system|application|react\s*app|system)\b/i.test(
      lower
    )
  ) {
    patch.projectKind = "webapp";
    if (/\b(dashboard|admin\s*panel|hrms|portal)\b/i.test(lower)) {
      patch.isDashboard = true;
    }
    matchedAny = true;
  } else if (
    /\b(landing\s*page|landing|one[\s-]?page|single[\s-]?page|1[\s-]?page|promo\s*page|ek\s*page)\b/i.test(
      lower
    )
  ) {
    patch.projectKind = "landing";
    matchedAny = true;
  } else if (
    /\b(business\s*website|company\s*website|corporate\s*site|portfolio\s*website|business\s*site|multi[\s-]?page|website|web\s*site)\b/i.test(
      lower
    )
  ) {
    // Only auto-set business website if not merely asking "what websites do you build"
    if (
      currentStep === "projectType" ||
      /\b(need|want|build|make|quote|estimate|cost|price|banwana|banwani|chahiye|business\s*website|company\s*website|portfolio\s*website)\b/i.test(
        lower
      )
    ) {
      patch.projectKind = "business";
      matchedAny = true;
    }
  }

  // 2. Scale / size
  const pageMatch = lower.match(/\b(\d+)\s*(?:[-–to]+\s*(\d+)\s*)?(?:pages?|screens?|sections?|views?|safhe)\b/i);
  if (pageMatch) {
    const firstNum = Number.parseInt(pageMatch[1], 10);
    const secondNum = pageMatch[2] ? Number.parseInt(pageMatch[2], 10) : firstNum;
    const count = Math.max(firstNum, secondNum);
    if (count <= 3) {
      patch.scale = "small";
    } else if (count <= 7) {
      patch.scale = "medium";
    } else {
      patch.scale = "large";
    }
    patch.scaleLabel = pageMatch[2]
      ? `${pageMatch[1]}–${pageMatch[2]} pages`
      : `${pageMatch[1]} ${firstNum === 1 ? "page" : "pages"}`;
    matchedAny = true;
  } else if (
    /\b(small|simple|basic|minimal|starter|compact|mvp|1[-–]3|chota|choti|sada|basic\s*features?)\b/i.test(
      lower
    ) &&
    (currentStep === "scale" || /\b(pages?|features?|scope|size|scale|site|app|website|chota|choti)\b/i.test(lower))
  ) {
    patch.scale = "small";
    patch.scaleLabel = lang === "ur" ? "Chota / Basic (1–3 pages ya core features)" : "Small / Basic (1–3 pages or core features)";
    matchedAny = true;
  } else if (
    /\b(medium|standard\s*size|moderate|mid|4[-–]7|5[-–]8|darmiyana|normal\s*size)\b/i.test(lower) &&
    (currentStep === "scale" || /\b(pages?|features?|scope|size|scale|darmiyana)\b/i.test(lower))
  ) {
    patch.scale = "medium";
    patch.scaleLabel = lang === "ur" ? "Medium (4–7 pages ya standard features)" : "Medium (4–7 pages or standard features)";
    matchedAny = true;
  } else if (
    /\b(large|big|complex|full[\s-]?scale|advanced|multi[\s-]?role|8\+|10\+|bara|bari|bada|badi|zyada\s*features?)\b/i.test(
      lower
    ) &&
    (currentStep === "scale" || /\b(pages?|features?|scope|size|scale|app|dashboard|bara|bari|bada|badi)\b/i.test(lower))
  ) {
    patch.scale = "large";
    patch.scaleLabel = lang === "ur" ? "Bara / Complex (8+ pages ya multiple modules)" : "Large / Complex (8+ pages or multi-module)";
    matchedAny = true;
  }

  // 3. Extras
  const detectedExtras: string[] = [];
  if (/\b(contact\s*form|inquiry\s*form|lead\s*form|form)\b/i.test(lower)) {
    detectedExtras.push("Contact form");
  }
  if (/\b(animations?|animated|gsap|framer|motion|transitions?)\b/i.test(lower)) {
    detectedExtras.push("Animations");
  }
  if (/\b(cms|blog|content\s*management|sanity|strapi|editable\s*content)\b/i.test(lower)) {
    detectedExtras.push("CMS");
  }
  if (/\b(payments?|payment\s*gateway|stripe|checkout|jazzcash|easypaisa|billing|online\s*pay)\b/i.test(lower)) {
    detectedExtras.push("Payments");
  }
  if (/\b(api\s*integration|rest\s*api|third[\s-]?party\s*api|backend|auth|authentication|login|database|mongodb)\b/i.test(lower)) {
    detectedExtras.push("API integration");
  }

  if (detectedExtras.length > 0) {
    patch.extras = detectedExtras;
    patch.extrasAnswered = true;
    matchedAny = true;
  } else if (
    currentStep === "extras" &&
    /\b(none|nothing|no\s*extras?|skip|nope|no|simple|basic|koi\s*nahi|kuch\s*nahi|nahi|nai|bas\s*simple)\b/i.test(
      lower
    )
  ) {
    patch.extras = [];
    patch.extrasAnswered = true;
    matchedAny = true;
  }

  // 4. Speed / urgency
  if (
    /\b(urgent|urgently|asap|rush|fast|fast[\s-]?track|quick|quickly|immediately|jaldi|foran|fouri|tez|this\s*week|is\s*hafte)\b/i.test(
      lower
    )
  ) {
    patch.urgency = "fast";
    patch.urgencyLabel = lang === "ur" ? "Urgent / Jaldi chahiye" : "Urgent / Fast-track";
    matchedAny = true;
  } else if (
    /\b(flexible|no\s*rush|relaxed|whenever|next\s*month|koi\s*jaldi\s*nahi|aaram\s*se|aram\s*se|baad\s*mein)\b/i.test(
      lower
    )
  ) {
    patch.urgency = "flexible";
    patch.urgencyLabel = lang === "ur" ? "Flexible / Koi jaldi nahi" : "Flexible / No rush";
    matchedAny = true;
  } else if (
    /\b(standard|normal|regular|usual|typical|1[-–]2\s*weeks?|2[-–]4\s*weeks?|aam|normal\s*speed)\b/i.test(
      lower
    ) &&
    (currentStep === "urgency" || /\b(speed|timeline|urgency|delivery|waqt|haft)\b/i.test(lower))
  ) {
    patch.urgency = "standard";
    patch.urgencyLabel = lang === "ur" ? "Standard timeline" : "Standard timeline";
    matchedAny = true;
  }

  return { patch, matchedAny };
}

function mergeEstimate(
  current: EstimateData,
  patch: Partial<EstimateData>
): EstimateData {
  const mergedExtras =
    patch.extras && patch.extras.length > 0
      ? Array.from(new Set([...(current.extras ?? []), ...patch.extras]))
      : patch.extrasAnswered && !current.extras?.length
        ? []
        : current.extras;

  return {
    ...current,
    ...patch,
    extras: mergedExtras,
    extrasAnswered: patch.extrasAnswered ?? current.extrasAnswered,
  };
}

function getNextMissingEstimateStep(estimate: EstimateData): EstimateStep {
  if (!estimate.projectKind) return "projectType";
  if (!estimate.scale) return "scale";
  if (!estimate.extrasAnswered) return "extras";
  if (!estimate.urgency) return "urgency";
  return "leadCapture";
}

function buildEstimateStepResponse(
  nextStep: EstimateStep,
  state: ConversationState,
  acknowledgement?: string
): AssistantResponse {
  const { lang, estimate } = state;
  const prefix = acknowledgement ? `${acknowledgement}\n\n` : "";

  if (nextStep === "projectType") {
    return {
      text:
        lang === "ur"
          ? `${prefix}Zaroor! Main aapko rough PKR estimate de sakta hoon. Pehle batayein aap kis tarah ka project banwana chahte hain?`
          : `${prefix}Sure! I can put together a rough PKR estimate for you. First, what type of project are you looking to build?`,
      actions:
        lang === "ur"
          ? [
              { label: "Landing Page", type: "quick-reply", payload: "Landing page", tone: "coral" },
              { label: "Business Website", type: "quick-reply", payload: "Business website", tone: "green" },
              { label: "Web App / Dashboard", type: "quick-reply", payload: "Web app / dashboard", tone: "green" },
              { label: "E-Commerce", type: "quick-reply", payload: "E-commerce website", tone: "coral" },
            ]
          : [
              { label: "Landing Page", type: "quick-reply", payload: "Landing page", tone: "coral" },
              { label: "Business Website", type: "quick-reply", payload: "Business website", tone: "green" },
              { label: "Web App / Dashboard", type: "quick-reply", payload: "Web app / dashboard", tone: "green" },
              { label: "E-Commerce", type: "quick-reply", payload: "E-commerce website", tone: "coral" },
            ],
      nextState: { ...state, estimateStep: "projectType", estimatePaused: false },
    };
  }

  if (nextStep === "scale") {
    const isApp = estimate.projectKind === "webapp" || estimate.projectKind === "ecommerce";
    return {
      text:
        lang === "ur"
          ? `${prefix}Size ya scope kitna hoga? (${isApp ? "kitne screens ya main features?" : "taqreeban kitne pages honge?"})`
          : `${prefix}What’s the rough size or scope? (${isApp ? "number of views or core features" : "roughly how many pages"})`,
      actions:
        lang === "ur"
          ? [
              { label: "Chota (1–3 pages / basic)", type: "quick-reply", payload: "Small (1–3 pages / basic)", tone: "green" },
              { label: "Medium (4–7 pages)", type: "quick-reply", payload: "Medium (4–7 pages)", tone: "coral" },
              { label: "Bara (8+ pages / full)", type: "quick-reply", payload: "Large (8+ pages / full)", tone: "green" },
            ]
          : [
              { label: "Small (1–3 pages / core)", type: "quick-reply", payload: "Small (1–3 pages / core)", tone: "green" },
              { label: "Medium (4–7 pages)", type: "quick-reply", payload: "Medium (4–7 pages)", tone: "coral" },
              { label: "Large (8+ pages / full)", type: "quick-reply", payload: "Large (8+ pages / full)", tone: "green" },
            ],
      nextState: { ...state, estimateStep: "scale", estimatePaused: false },
    };
  }

  if (nextStep === "extras") {
    return {
      text:
        lang === "ur"
          ? `${prefix}Koi extras chahiye? Jaise contact form, animations, CMS, payments, ya API integration — aap ek se zyada bhi likh sakte hain.`
          : `${prefix}Any extras you need? For example: contact form, animations, CMS, payments, or API integration — feel free to mention multiple or skip.`,
      actions:
        lang === "ur"
          ? [
              { label: "Contact form & animations", type: "quick-reply", payload: "Contact form and animations", tone: "coral" },
              { label: "API integration", type: "quick-reply", payload: "API integration", tone: "green" },
              { label: "CMS / Payments", type: "quick-reply", payload: "CMS and payments", tone: "green" },
              { label: "Koi extra nahi", type: "quick-reply", payload: "Koi extra nahi", tone: "coral" },
            ]
          : [
              { label: "Contact form & animations", type: "quick-reply", payload: "Contact form and animations", tone: "coral" },
              { label: "API integration", type: "quick-reply", payload: "API integration", tone: "green" },
              { label: "CMS / Payments", type: "quick-reply", payload: "CMS and payments", tone: "green" },
              { label: "None / Keep it simple", type: "quick-reply", payload: "No extras", tone: "coral" },
            ],
      nextState: { ...state, estimateStep: "extras", estimatePaused: false },
    };
  }

  if (nextStep === "urgency") {
    return {
      text:
        lang === "ur"
          ? `${prefix}Aap ko kitni jaldi chahiye — standard timeline, urgent / fast-track, ya flexible?`
          : `${prefix}How soon do you need this — standard pace, urgent / fast-track, or flexible?`,
      actions:
        lang === "ur"
          ? [
              { label: "Standard timeline", type: "quick-reply", payload: "Standard timeline", tone: "green" },
              { label: "Urgent / Jaldi", type: "quick-reply", payload: "Urgent / Jaldi", tone: "coral" },
              { label: "Flexible", type: "quick-reply", payload: "Flexible", tone: "green" },
            ]
          : [
              { label: "Standard timeline", type: "quick-reply", payload: "Standard timeline", tone: "green" },
              { label: "Urgent / Fast-track", type: "quick-reply", payload: "Urgent / Fast-track", tone: "coral" },
              { label: "Flexible", type: "quick-reply", payload: "Flexible", tone: "green" },
            ],
      nextState: { ...state, estimateStep: "urgency", estimatePaused: false },
    };
  }

  // All 4 estimate fields collected -> calculate rough PKR range & ask for lead info!
  const computed = computeEstimate(estimate, lang);
  const updatedEstimate: EstimateData = {
    ...estimate,
    rangeMinPkr: computed.minPkr,
    rangeMaxPkr: computed.maxPkr,
    timelineText: computed.timelineText,
  };
  const kindLabel = getProjectKindLabel(
    updatedEstimate.projectKind ?? "business",
    lang,
    updatedEstimate.isDashboard
  );
  const extrasDisplay =
    updatedEstimate.extras && updatedEstimate.extras.length > 0
      ? updatedEstimate.extras.join(", ")
      : lang === "ur"
        ? "Standard (koi extra nahi)"
        : "Standard (no extras)";

  const text =
    lang === "ur"
      ? `${prefix}Aap ki requirements ke mutabiq rough estimate:\n• Project: ${kindLabel} (${updatedEstimate.scaleLabel ?? "Medium"})\n• Extras: ${extrasDisplay}\n• Speed: ${updatedEstimate.urgencyLabel ?? "Standard"}\n• Rough Range: ${formatPkr(computed.minPkr)} – ${formatPkr(computed.maxPkr)}\n• Typical Timeline: ${computed.timelineText}\n\nNote: Yeh sirf rough estimate hai — exact quote aur timeline ek choti si discussion ke baad confirm hoti hai.\n\nAgar aap aage barhna chahte hain, neeche apna naam, email aur thori si project details share kar dein — main ek tidy summary bana dunga jo aap seedha bhej sakte hain.`
      : `${prefix}Based on what you shared, here’s my rough estimate:\n• Project: ${kindLabel} (${updatedEstimate.scaleLabel ?? "Medium"})\n• Extras: ${extrasDisplay}\n• Pace: ${updatedEstimate.urgencyLabel ?? "Standard"}\n• Rough Range: ${formatPkr(computed.minPkr)} – ${formatPkr(computed.maxPkr)}\n• Typical Timeline: ${computed.timelineText}\n\nNote: This is a rough estimate — I confirm the exact quote and timeline after a quick discussion.\n\nShare your name, email, and a few project details below (or type them here) and I’ll prepare a tidy summary you can send straight to me.`;

  return {
    text,
    nextState: {
      ...state,
      estimate: updatedEstimate,
      estimateStep: "leadCapture",
      estimatePaused: false,
    },
  };
}

function detectKnowledgeTopic(input: string): string | null {
  const lower = input.toLowerCase();

  if (/\b(hrms|human\s*resource|leave\s*management|employee\s*dashboard)\b/i.test(lower)) {
    return "project-hrms";
  }
  if (/\b(tmdb|movie\s*explorer|movies?\s*app|film)\b/i.test(lower)) {
    return "project-tmdb";
  }
  if (/\b(this\s*(portfolio|site|website)|personal\s*portfolio|chatbot)\b/i.test(lower)) {
    return "project-portfolio";
  }
  if (
    /\b(background|education|university|dsu|dha\s*suffa|cgpa|gpa|dean'?s?\s*list|semester|student|codealpha|squad\s*coders|diploma|internship\s*experience|about\s*(you|yourself|emad)|who\s*are\s*you|apne\s*baare|kaun\s*ho|parhai|degree)\b/i.test(
      lower
    )
  ) {
    return "background";
  }
  if (
    /\b(projects?|portfolio|selected\s*work|examples?|showcase|case\s*stud|github\s*projects?|kaam\s*dikhao|projects?\s*dikhao|kya\s*banaya)\b/i.test(
      lower
    )
  ) {
    return "projects";
  }
  if (
    /\b(skills?|tech\s*stack|stack|technologies|tools?|react|javascript|node\.?js|express|tailwind|gsap|framer\s*motion|typescript|mongodb|rest\s*api|kya\s*aata|konsi\s*tech)\b/i.test(
      lower
    )
  ) {
    return "skills";
  }
  if (
    /\b(availab|open\s*to|freelance|internship|karachi|location|where\s*are\s*you|remote|worldwide|pakistan|international|kahan\s*se|kahan\s*rehte|available\s*ho)\b/i.test(
      lower
    )
  ) {
    return "availability";
  }
  if (
    /\b(contact|email|mail|linkedin|github|reach\s*you|talk\s*to\s*you|raabta|rabta|kaise\s*contact|number|whatsapp)\b/i.test(
      lower
    )
  ) {
    return "contact";
  }
  if (
    /\b(timeline|how\s*long|duration|turnaround|kitna\s*waqt|kitne\s*din|kitna\s*time|kab\s*tak)\b/i.test(
      lower
    )
  ) {
    return "timelines";
  }
  if (
    /\b(services?|what\s*do\s*you\s*(do|offer|build)|kya\s*karte\s*ho|kya\s*banate\s*ho|kya\s*services)\b/i.test(
      lower
    )
  ) {
    return "services";
  }
  if (
    /\b(pricing|prices?|rates?|charges?|packages?|kharcha|kitne\s*paise|kitna\s*charge|pkr)\b/i.test(
      lower
    )
  ) {
    return "pricing";
  }
  if (
    /^(hi|hello|hey|salam|assalam|assalamu\s*alaikum|aoa|yo|good\s*(morning|afternoon|evening)|greetings)\b/i.test(
      lower
    )
  ) {
    return "greeting";
  }
  if (/\b(thanks|thank\s*you|thx|shukriya|shukria|bye|goodbye|allah\s*hafiz|khuda\s*hafiz|cheers)\b/i.test(lower)) {
    return "thanks";
  }
  return null;
}

function isEstimateTrigger(input: string): boolean {
  return /\b(quote|estimate|rough\s*estimate|cost|how\s*much|kitna\s*(kharcha|lagega|paisa|paise|cost)|hire|start\s*a\s*project|get\s*an?\s*estimate|want\s*to\s*build|need\s*a\s*(landing|website|web\s*app|dashboard|store|e-?commerce)|banwana|banwani|website\s*chahiye|app\s*chahiye|dashboard\s*chahiye)\b/i.test(
    input
  );
}

function isResumeTrigger(input: string): boolean {
  return /\b(continue|resume|yes|yeah|yep|sure|ok|okay|haan|han|ji|jee|theek|thik|chalo|aage\s*barho|continue\s*estimate|estimate\s*continue)\b/i.test(
    input
  );
}

function answerKnowledgeTopic(
  topic: string,
  state: ConversationState,
  canResumeEstimate: boolean
): AssistantResponse {
  const { lang } = state;
  const resumeAction: AssistantAction[] = canResumeEstimate
    ? [
        {
          label: lang === "ur" ? "Estimate continue karein" : "Continue estimate",
          type: "continue-estimate",
          tone: "primary",
        },
      ]
    : [];
  const resumeNote = canResumeEstimate
    ? lang === "ur"
      ? "\n\nJab aap ready hon, hum aapka project estimate wahin se continue kar sakte hain."
      : "\n\nWhenever you’re ready, we can pick up your project estimate right where we left off."
    : "";

  const nextState: ConversationState = {
    ...state,
    estimatePaused: canResumeEstimate ? true : state.estimatePaused,
  };

  switch (topic) {
    case "project-hrms": {
      const p = PROJECTS[0];
      return {
        text:
          lang === "ur"
            ? `HRMS mera role-based HR management system hai jo maine Node.js, Express aur MongoDB ke sath banaya hai. Is mein Admin, HR aur Employee ke alag dashboards, leave approval workflow, JWT authentication aur profile uploads shamil hain. Code GitHub par public hai.${resumeNote}`
            : `HRMS is a role-based HR management system I built with Node.js, Express, and MongoDB. It includes separate Admin, HR, and Employee dashboards, leave request approvals, JWT authentication, bcrypt hashing, and profile uploads. The code is public on GitHub.${resumeNote}`,
        actions: [
          ...resumeAction,
          { label: lang === "ur" ? "HRMS details dekhein" : "Open HRMS details", type: "open-project", payload: p.id, tone: canResumeEstimate ? "green" : "primary" },
          { label: lang === "ur" ? "Aisa project estimate karein" : "Estimate something similar", type: "start-estimate", tone: "coral" },
        ],
        nextState,
      };
    }

    case "project-tmdb": {
      const p = PROJECTS[1];
      return {
        text:
          lang === "ur"
            ? `TMDB Movie Explorer meri React + Tailwind CSS web app hai jo TMDB API se connected hai. Is mein live search, trailers, detailed movie aur cast/person pages, aur poster ke colours ke mutabiq dynamic theming hai.${resumeNote}`
            : `TMDB Movie Explorer is a React and Tailwind CSS web app I built with the TMDB API. It features live search, trailers, detailed movie and cast/person pages, and artwork-driven colour theming based on each movie poster.${resumeNote}`,
        actions: [
          ...resumeAction,
          { label: lang === "ur" ? "TMDB details dekhein" : "Open TMDB details", type: "open-project", payload: p.id, tone: canResumeEstimate ? "green" : "primary" },
          { label: lang === "ur" ? "Estimate lein" : "Get an estimate", type: "start-estimate", tone: "coral" },
        ],
        nextState,
      };
    }

    case "project-portfolio": {
      const p = PROJECTS[2];
      return {
        text:
          lang === "ur"
            ? `Yeh Personal Portfolio Website maine React, smooth animations, working contact form aur is interactive chat/scope estimator ke sath khud design aur build ki hai.${resumeNote}`
            : `This Personal Portfolio Website is built by me with React, smooth motion animations, a working contact form, and this interactive project estimator.${resumeNote}`,
        actions: [
          ...resumeAction,
          { label: lang === "ur" ? "Portfolio details" : "Open portfolio details", type: "open-project", payload: p.id, tone: canResumeEstimate ? "green" : "primary" },
          { label: lang === "ur" ? "Apni site ka estimate lein" : "Estimate your website", type: "start-estimate", tone: "coral" },
        ],
        nextState,
      };
    }

    case "projects":
      return {
        text:
          lang === "ur"
            ? `Yeh mere 3 main projects hain jo aap abhi dekh sakte hain:\n• HRMS — role-based HR management system (admin, HR & employee dashboards; Node.js, Express, MongoDB)\n• TMDB Movie Explorer — React + Tailwind movie discovery app (TMDB API, search, trailers, detail pages)\n• Personal Portfolio Website — yeh site (React, animations, contact form, scope estimator)\n\nSab code GitHub par available hai: github.com/emaddkhan${resumeNote}`
            : `Here are the projects I’ve built that you can inspect right here:\n• HRMS — role-based HR management system with admin, HR & employee dashboards (Node.js, Express, MongoDB)\n• TMDB Movie Explorer — React + Tailwind movie discovery app powered by the TMDB API (search, trailers, rich detail pages)\n• Personal Portfolio Website — this site (React, animations, contact form, interactive scope estimator)\n\nYou can also check my code on GitHub: github.com/emaddkhan${resumeNote}`,
        actions: [
          ...resumeAction,
          { label: "HRMS", type: "open-project", payload: "hrms", tone: "green" },
          { label: "TMDB Explorer", type: "open-project", payload: "tmdb-movie-explorer", tone: "coral" },
          { label: "Portfolio", type: "open-project", payload: "portfolio", tone: "green" },
        ],
        nextState,
      };

    case "services":
      return {
        text:
          lang === "ur"
            ? `Main in 3 cheezon par kaam karta hoon:\n1. Business websites & landing pages\n2. React web apps & dashboards\n3. API integration & frontend improvements\n\nAgar aap ke paas koi project idea hai toh main abhi rough PKR estimate de sakta hoon.${resumeNote}`
            : `I focus on three core areas:\n1. Business websites & landing pages\n2. React web apps & dashboards\n3. API integration & frontend improvements\n\nIf you have a project in mind, I can walk you through a quick rough estimate right here.${resumeNote}`,
        actions: [
          ...resumeAction,
          ...(canResumeEstimate
            ? []
            : [{ label: lang === "ur" ? "Estimate lein" : "Get an estimate", type: "start-estimate" as const, tone: "primary" as const }]),
          { label: lang === "ur" ? "Pricing dekhein" : "Pricing", type: "quick-reply", payload: lang === "ur" ? "Pricing kya hai?" : "What is your pricing?", tone: "coral" },
        ],
        nextState,
      };

    case "pricing":
      return {
        text:
          lang === "ur"
            ? `Meri rough PKR pricing ranges yeh hain (exact quote hamesha ek choti si discussion ke baad confirm hoti hai):\n• Landing page: PKR 25,000–45,000\n• Business website: PKR 45,000–90,000\n• E-commerce: PKR 70,000–150,000\n• Web app / dashboard: PKR 90,000–200,000\n\nAgar aap chahein toh main 3–4 chote sawalon se aap ke project ka rough estimate nikaal deta hoon.${resumeNote}`
            : `Here are my rough PKR pricing ranges (these are rough estimates — the exact quote comes after a short discussion):\n• Landing page: PKR 25,000–45,000\n• Business website: PKR 45,000–90,000\n• E-commerce: PKR 70,000–150,000\n• Web app / dashboard: PKR 90,000–200,000\n\nWant me to narrow this down for your specific project with a few quick questions?${resumeNote}`,
        actions: [
          ...resumeAction,
          ...(canResumeEstimate
            ? []
            : [{ label: lang === "ur" ? "Rough estimate lein" : "Get an estimate", type: "start-estimate" as const, tone: "primary" as const }]),
          { label: lang === "ur" ? "Timelines?" : "Typical timelines", type: "quick-reply", payload: lang === "ur" ? "Kitna waqt lagta hai?" : "What are your typical timelines?", tone: "green" },
        ],
        nextState,
      };

    case "timelines":
      return {
        text:
          lang === "ur"
            ? `Typical rough timelines (scope discuss karne ke baad confirm hoti hain):\n• Landing page: taqreeban 1 hafta\n• Business website: 1–2 haftay\n• Web app / dashboard: 2–4+ haftay (scope par depend karta hai)\n\nMain build ke dauran staging links share karta rehta hoon taa ke aap progress dekh sakein.${resumeNote}`
            : `Here’s my typical rough timeline guidance (confirmed once we discuss scope):\n• Landing page: about 1 week\n• Business website: 1–2 weeks\n• Web app / dashboard: 2–4+ weeks depending on scope\n\nI share staging links along the way so you can test progress before launch.${resumeNote}`,
        actions: [
          ...resumeAction,
          ...(canResumeEstimate
            ? []
            : [{ label: lang === "ur" ? "Estimate lein" : "Get an estimate", type: "start-estimate" as const, tone: "primary" as const }]),
          { label: lang === "ur" ? "Process dekhein" : "View process", type: "jump-section", payload: "#process", tone: "green" },
        ],
        nextState,
      };

    case "skills":
      return {
        text:
          lang === "ur"
            ? `Mera main stack:\n• Frontend: React, JavaScript, TypeScript, Tailwind CSS, GSAP, Framer Motion\n• Backend & APIs: Node.js, Express, MongoDB, REST APIs\n\nAap mere projects mein is stack ka live code dekh sakte hain.${resumeNote}`
            : `My core skills and stack:\n• Frontend: React, JavaScript, TypeScript, Tailwind CSS, GSAP, Framer Motion\n• Backend & Data: Node.js, Express, MongoDB, REST APIs\n\nYou can see this stack in action across my HRMS, TMDB Movie Explorer, and portfolio projects.${resumeNote}`,
        actions: [
          ...resumeAction,
          { label: lang === "ur" ? "Projects dikhao" : "See projects", type: "quick-reply", payload: lang === "ur" ? "Apne projects dikhao" : "Show me your projects", tone: "green" },
          ...(canResumeEstimate
            ? []
            : [{ label: lang === "ur" ? "Estimate lein" : "Get an estimate", type: "start-estimate" as const, tone: "coral" as const }]),
        ],
        nextState,
      };

    case "availability":
      return {
        text:
          lang === "ur"
            ? `Ji bilkul — main freelance projects aur internships dono ke liye available hoon. Main Karachi, Pakistan mein based hoon aur worldwide remote kaam karta hoon.${resumeNote}`
            : `Yes, I’m currently open to both freelance projects and internships. I’m based in Karachi, Pakistan, and I work remotely with clients and teams worldwide.${resumeNote}`,
        actions: [
          ...resumeAction,
          ...(canResumeEstimate
            ? []
            : [{ label: lang === "ur" ? "Estimate lein" : "Get an estimate", type: "start-estimate" as const, tone: "primary" as const }]),
          { label: lang === "ur" ? "Contact karein" : "Contact", type: "jump-section", payload: "#contact", tone: "green" },
        ],
        nextState,
      };

    case "background":
      return {
        text:
          lang === "ur"
            ? `Main Emad Khan hoon — DHA Suffa University (DSU) mein BS Software Engineering (semester 3) kar raha hoon, CGPA 3.75 ke sath Dean’s List par hoon. Is ke ilawa maine CodeAlpha mein frontend development internship aur Squad Coders se front-end diploma complete kiya hai.${resumeNote}`
            : `I’m Emad Khan — a 3rd-semester BS Software Engineering student at DHA Suffa University (DSU) on the Dean’s List with a 3.75 CGPA. I’ve also completed a frontend development internship at CodeAlpha and a front-end development diploma from Squad Coders.${resumeNote}`,
        actions: [
          ...resumeAction,
          { label: lang === "ur" ? "Projects dikhao" : "See projects", type: "quick-reply", payload: lang === "ur" ? "Apne projects dikhao" : "Show me your projects", tone: "green" },
          { label: "LinkedIn", type: "open-url", payload: LINKEDIN_URL, tone: "coral" },
        ],
        nextState,
      };

    case "contact":
      return {
        text:
          lang === "ur"
            ? `Aap mujhe directly yahan reach kar sakte hain:\n• Email: ${CONTACT_EMAIL}\n• LinkedIn: linkedin.com/in/emaddkhan\n• GitHub: github.com/emaddkhan\n\nYa phir neeche page par Contact Form fill kar dein.${resumeNote}`
            : `You can reach me directly here:\n• Email: ${CONTACT_EMAIL}\n• LinkedIn: linkedin.com/in/emaddkhan\n• GitHub: github.com/emaddkhan\n\nOr fill out the Contact Form right below on this page.${resumeNote}`,
        actions: [
          ...resumeAction,
          { label: lang === "ur" ? "Contact Form kholein" : "Go to Contact Form", type: "jump-section", payload: "#contact", tone: canResumeEstimate ? "green" : "primary" },
          { label: "LinkedIn", type: "open-url", payload: LINKEDIN_URL, tone: "coral" },
          { label: "GitHub", type: "open-url", payload: GITHUB_URL, tone: "green" },
        ],
        nextState,
      };

    case "greeting":
      return {
        text:
          lang === "ur"
            ? `Assalam-o-Alaikum! Main Emad Khan hoon — Karachi se frontend aur React developer. Aap mujh se mere projects, skills, pricing ya timelines ke baare mein pooch sakte hain, ya apne project ka rough estimate le sakte hain.${resumeNote}`
            : `Hi! I’m Emad Khan, a frontend & React developer based in Karachi. Feel free to ask about my projects, skills, pricing, or timelines — or we can put together a quick rough estimate for your project.${resumeNote}`,
        actions: canResumeEstimate ? [...resumeAction, ...getDefaultQuickActions(lang).slice(1)] : getDefaultQuickActions(lang),
        nextState,
      };

    case "thanks":
    default:
      return {
        text:
          lang === "ur"
            ? `Shukriya! Jab bhi aap website, React app ya dashboard ke baare mein baat karna chahein, mujhe email karein (${CONTACT_EMAIL}) ya Contact Form use kar lein.${resumeNote}`
            : `You’re welcome! Whenever you’re ready to discuss a website, React app, or dashboard, feel free to use the Contact Form or email me at ${CONTACT_EMAIL}.${resumeNote}`,
        actions: canResumeEstimate
          ? [...resumeAction, { label: lang === "ur" ? "Contact Form" : "Contact Form", type: "jump-section", payload: "#contact", tone: "green" }]
          : [
              { label: lang === "ur" ? "Estimate lein" : "Get an estimate", type: "start-estimate", tone: "primary" },
              { label: lang === "ur" ? "Contact Form" : "Contact Form", type: "jump-section", payload: "#contact", tone: "green" },
            ],
        nextState,
      };
  }
}

export function startEstimateFlow(state: ConversationState): AssistantResponse {
  const freshState: ConversationState = {
    lang: state.lang,
    estimateStep: "projectType",
    estimatePaused: false,
    estimate: {},
  };
  return buildEstimateStepResponse("projectType", freshState);
}

export function continueEstimateFlow(state: ConversationState): AssistantResponse {
  const nextStep = getNextMissingEstimateStep(state.estimate);
  return buildEstimateStepResponse(nextStep, {
    ...state,
    estimatePaused: false,
  });
}

export function submitLeadDetails(
  state: ConversationState,
  lead: { name: string; email: string; details: string }
): AssistantResponse {
  const updatedEstimate: EstimateData = {
    ...state.estimate,
    name: lead.name.trim(),
    email: lead.email.trim(),
    details: lead.details.trim(),
  };
  const summary = buildLeadSummary(updatedEstimate, state.lang);
  const text =
    state.lang === "ur"
      ? "Shukriya! Maine aap ki project summary ready kar di hai. Aap neeche se seedha mujhe bhej sakte hain ya Contact Form / Email mein khol sakte hain."
      : "Thanks! I’ve put together a tidy summary of your project below. You can send it to me directly, prefill the Contact Form, or open it in your email app.";

  return {
    text,
    leadSummary: summary,
    nextState: {
      ...state,
      estimate: updatedEstimate,
      estimateStep: "summary",
      estimatePaused: false,
    },
  };
}

export function generateStudioAssistantReply(
  rawInput: string,
  prevState: ConversationState = INITIAL_CONVERSATION_STATE
): AssistantResponse {
  const cleaned = rawInput.trim();
  const lang = detectLanguage(cleaned, prevState.lang);
  const state: ConversationState = { ...prevState, lang };

  if (!cleaned) {
    return {
      text:
        lang === "ur"
          ? "Mujh se mere projects, skills, pricing ya availability ke baare mein poochein — ya apne project ka rough estimate lein."
          : "Ask me about my projects, skills, pricing, or availability — or let’s put together a rough project estimate.",
      actions: getDefaultQuickActions(lang),
      nextState: state,
    };
  }

  const inActiveEstimate =
    state.estimateStep !== "idle" &&
    state.estimateStep !== "summary" &&
    !state.estimatePaused;
  const hasPausedEstimate =
    state.estimatePaused &&
    state.estimateStep !== "idle" &&
    state.estimateStep !== "summary";

  // If paused and user wants to continue
  if (hasPausedEstimate && isResumeTrigger(cleaned) && !detectKnowledgeTopic(cleaned)) {
    return continueEstimateFlow(state);
  }

  // If in leadCapture and the user typed their email directly in chat
  if (inActiveEstimate && state.estimateStep === "leadCapture") {
    const emailMatch = cleaned.match(/[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+/);
    if (emailMatch) {
      const email = emailMatch[0];
      const withoutEmail = cleaned.replace(email, "").replace(/[,;]+/g, " ").trim();
      const nameMatch = withoutEmail.match(/(?:my\s*name\s*is|i'?m|name[:\s]+|mera\s*naam)\s+([a-zA-Z\s]{2,35})/i);
      const name = nameMatch
        ? nameMatch[1].trim()
        : state.estimate.name || withoutEmail.split(/\s+/).slice(0, 2).join(" ") || "Visitor";
      return submitLeadDetails(state, {
        name,
        email,
        details: withoutEmail || state.estimate.details || "Shared via chat",
      });
    }
  }

  // Extract any estimate slots mentioned in this message
  const { patch, matchedAny } = extractEstimateSlots(
    cleaned,
    inActiveEstimate ? state.estimateStep : "idle",
    lang
  );
  const topic = detectKnowledgeTopic(cleaned);
  const wantsEstimate = isEstimateTrigger(cleaned);

  // Case 1: User is actively in the estimate flow
  if (inActiveEstimate) {
    // Did they change topic mid-flow (asked a clear knowledge question without answering the current step)?
    const answeredCurrentStep =
      (state.estimateStep === "projectType" && Boolean(patch.projectKind)) ||
      (state.estimateStep === "scale" && Boolean(patch.scale)) ||
      (state.estimateStep === "extras" && Boolean(patch.extrasAnswered)) ||
      (state.estimateStep === "urgency" && Boolean(patch.urgency));

    if (topic && !answeredCurrentStep && topic !== "pricing") {
      return answerKnowledgeTopic(topic, state, true);
    }

    if (matchedAny) {
      const merged = mergeEstimate(state.estimate, patch);
      const nextStep = getNextMissingEstimateStep(merged);
      const ackParts: string[] = [];
      if (patch.projectKind) {
        ackParts.push(getProjectKindLabel(patch.projectKind, lang, patch.isDashboard));
      }
      if (patch.scaleLabel) ackParts.push(patch.scaleLabel);
      if (patch.extras && patch.extras.length > 0) ackParts.push(patch.extras.join(", "));
      else if (patch.extrasAnswered) ackParts.push(lang === "ur" ? "koi extra nahi" : "no extras");
      if (patch.urgencyLabel) ackParts.push(patch.urgencyLabel);

      const ack =
        ackParts.length > 0
          ? lang === "ur"
            ? `Noted: ${ackParts.join(" · ")}.`
            : `Got it — ${ackParts.join(" · ")}.`
          : undefined;

      return buildEstimateStepResponse(nextStep, { ...state, estimate: merged }, ack);
    }

    // If they typed a free-text answer for scale or extras that didn't hit exact keywords, accept it gracefully
    if (state.estimateStep === "scale" && cleaned.length >= 2 && !/\?$/.test(cleaned)) {
      const merged = mergeEstimate(state.estimate, {
        scale: "medium",
        scaleLabel: cleaned.slice(0, 60),
      });
      return buildEstimateStepResponse(
        getNextMissingEstimateStep(merged),
        { ...state, estimate: merged },
        lang === "ur" ? `Noted: ${cleaned.slice(0, 60)}.` : `Got it — ${cleaned.slice(0, 60)}.`
      );
    }
    if (state.estimateStep === "extras" && cleaned.length >= 2 && !/\?$/.test(cleaned)) {
      const merged = mergeEstimate(state.estimate, {
        extras: [cleaned.slice(0, 60)],
        extrasAnswered: true,
      });
      return buildEstimateStepResponse(
        getNextMissingEstimateStep(merged),
        { ...state, estimate: merged },
        lang === "ur" ? `Noted: ${cleaned.slice(0, 60)}.` : `Got it — ${cleaned.slice(0, 60)}.`
      );
    }
  }

  // Case 2: Starting a new estimate (either explicitly asking for quote/estimate OR giving project requirements directly)
  if (wantsEstimate && (matchedAny || topic !== "pricing")) {
    const merged = mergeEstimate({}, patch);
    const nextStep = getNextMissingEstimateStep(merged);
    const ackParts: string[] = [];
    if (patch.projectKind) {
      ackParts.push(getProjectKindLabel(patch.projectKind, lang, patch.isDashboard));
    }
    if (patch.scaleLabel) ackParts.push(patch.scaleLabel);
    if (patch.extras && patch.extras.length > 0) ackParts.push(patch.extras.join(", "));
    if (patch.urgencyLabel) ackParts.push(patch.urgencyLabel);

    const ack =
      ackParts.length > 0
        ? lang === "ur"
          ? `Samajh gaya (${ackParts.join(" · ")}) — main baqi sirf zaroori cheezein poochunga.`
          : `Got it (${ackParts.join(" · ")}) — I won’t re-ask what you already shared.`
        : undefined;

    return buildEstimateStepResponse(nextStep, { ...state, estimate: merged }, ack);
  }

  // Case 3: Direct knowledge question
  if (topic) {
    return answerKnowledgeTopic(topic, state, hasPausedEstimate);
  }

  // Case 4: Unknown topic -> politely say so and point to Contact Form or LinkedIn (no guessing)
  const fallbackActions: AssistantAction[] = [
    ...(hasPausedEstimate
      ? [
          {
            label: lang === "ur" ? "Estimate continue karein" : "Continue estimate",
            type: "continue-estimate" as const,
            tone: "primary" as const,
          },
        ]
      : [
          {
            label: lang === "ur" ? "Contact Form kholein" : "Open Contact Form",
            type: "prefill-contact" as const,
            projectType: "website" as const,
            note: cleaned,
            tone: "primary" as const,
          },
        ]),
    { label: "LinkedIn", type: "open-url", payload: LINKEDIN_URL, tone: "coral" },
    {
      label: lang === "ur" ? "Estimate lein" : "Get an estimate",
      type: "start-estimate",
      tone: "green",
    },
  ];

  return {
    text:
      lang === "ur"
        ? `Mujhe is baare mein yahan confirm maloomat nahi hain — main andaaza nahi lagana chahta. Aap mujhe Contact Form par message bhej dein ya LinkedIn (linkedin.com/in/emaddkhan) par pooch lein, main khud jawab de dunga.${hasPausedEstimate ? "\n\nYa hum aapka project estimate continue kar sakte hain." : ""}`
        : `I don’t have a solid answer for that right here and I’d rather not guess. Feel free to drop it in the Contact Form below or message me on LinkedIn (linkedin.com/in/emaddkhan) and I’ll get back to you personally.${hasPausedEstimate ? "\n\nOr we can continue your project estimate whenever you’re ready." : ""}`,
    actions: fallbackActions,
    nextState: state,
  };
}
