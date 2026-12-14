// Message Map Builder: plan an important message before you give it.
//
// One core message, three supporting points, evidence under each, and the
// hard questions answered ahead of time. Crisis mode adds the stakeholder
// list, what we know and don't, one spokesperson and a holding statement.
// The check rules are pure functions of the map, and every preset must pass
// all of them (the tests hold that line).

import { z } from "zod";

import { src as nvidia } from "./nvidia-earnings-narrative";

// ---------------------------------------------------------------- shape

export const LIMITS = { coreWords: 25, maxPoints: 5, maxEvidence: 4, maxQuestions: 8, maxStakeholders: 8, text: 400 } as const;

const text = z.string().max(LIMITS.text);
const list = (max: number) => z.array(text).max(max);

const crisisSchema = z.object({
  stakeholders: z.array(z.object({ who: text, needs: text })).max(LIMITS.maxStakeholders),
  know: list(LIMITS.maxEvidence),
  dontKnow: list(LIMITS.maxEvidence),
  nextUpdate: text,
  spokesperson: text,
  holding: z.string().max(LIMITS.text * 2),
});

export const mapSchema = z.object({
  title: text,
  audience: z.object({ who: text, cares: text, outcome: text }),
  core: text,
  points: z.array(z.object({ text, evidence: list(LIMITS.maxEvidence).min(1) })).min(1).max(LIMITS.maxPoints),
  ifAsked: z.array(z.object({ q: text, a: text })).max(LIMITS.maxQuestions),
  crisis: crisisSchema.nullable(),
});

export type MessageMap = z.infer<typeof mapSchema>;
export type Crisis = z.infer<typeof crisisSchema>;

export function blankMap(): MessageMap {
  return {
    title: "",
    audience: { who: "", cares: "", outcome: "" },
    core: "",
    points: [0, 1, 2].map(() => ({ text: "", evidence: [""] })),
    ifAsked: [{ q: "", a: "" }],
    crisis: null,
  };
}

export function blankCrisis(): Crisis {
  return {
    stakeholders: [
      { who: "Staff", needs: "" },
      { who: "Customers", needs: "" },
      { who: "Board", needs: "" },
    ],
    know: [""],
    dontKnow: [""],
    nextUpdate: "",
    spokesperson: "",
    holding: "",
  };
}

// ---------------------------------------------------------------- checks

/** Words that sound like a plan but say nothing. Kept short on purpose. */
export const JARGON = [
  "leverage",
  "synergy",
  "synergies",
  "paradigm",
  "best-in-class",
  "world-class",
  "cutting-edge",
  "game-changer",
  "game-changing",
  "circle back",
  "bandwidth",
  "low-hanging fruit",
  "move the needle",
  "deep dive",
  "holistic",
  "seamless",
  "robust",
  "utilize",
  "going forward",
  "value-add",
  "disrupt",
  "actionable",
] as const;

/** Openers that put context before the bottom line. */
export const PREAMBLES = [
  "as you know",
  "as you may know",
  "background",
  "in order to",
  "i wanted to",
  "we wanted to",
  "i'd like to",
  "we'd like to",
  "over the past",
  "first of all",
  "to begin",
  "thank you",
  "today we",
  "today i",
] as const;

const STOPWORDS = new Set(
  "a an and are as at be been but by can for from has have how in into is it its of on or our so that the their them then there these they this to was we were what when where which who will with you your about more than just also very each every".split(" "),
);

export const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);

/** Crude stems: lower-case, letters only, first five characters. Enough to match patient/patients, grow/growth. */
function stems(s: string): Set<string> {
  return new Set(
    words(s.toLowerCase())
      .map((w) => w.replace(/[^a-z0-9]/g, ""))
      .filter((w) => w.length >= 4 && !STOPWORDS.has(w))
      .map((w) => w.slice(0, 5)),
  );
}

export function findJargon(s: string): string[] {
  const lower = ` ${s.toLowerCase().replace(/[^a-z0-9' -]+/g, " ")} `;
  return JARGON.filter((term) => lower.includes(` ${term} `));
}

export type CheckId =
  | "bottom-line-first"
  | "core-length"
  | "three-points"
  | "evidence"
  | "carry-through"
  | "jargon"
  | "if-asked"
  | "crisis-honesty"
  | "crisis-one-voice"
  | "crisis-next-update";

export type Check = {
  id: CheckId;
  title: string;
  /** Why the rule exists, shown when it fires. */
  why: string;
  passed: boolean;
  /** What exactly is wrong, when it fails. */
  detail?: string;
  crisisOnly?: boolean;
};

const filled = (s: string) => s.trim().length > 0;

export function check(map: MessageMap): Check[] {
  const coreWords = words(map.core).length;
  const opener = map.core.trim().toLowerCase();
  const preamble = PREAMBLES.find((p) => opener.startsWith(p));
  const pointsFilled = map.points.filter((p) => filled(p.text));
  const coreStems = stems(map.core);
  const disconnected = map.points
    .map((p, i) => ({ i, p }))
    .filter(({ p }) => filled(p.text) && ![...stems(p.text)].some((s) => coreStems.has(s)));
  const noEvidence = map.points.map((p, i) => ({ i, p })).filter(({ p }) => !p.evidence.some(filled));
  const allText = [map.core, ...map.points.flatMap((p) => [p.text, ...p.evidence]), ...(map.crisis ? [map.crisis.holding] : [])].join(" \n ");
  const jargon = findJargon(allText);
  const answered = map.ifAsked.filter((x) => filled(x.q));
  const unanswered = answered.filter((x) => !filled(x.a));

  const checks: Check[] = [
    {
      id: "bottom-line-first",
      title: "Bottom line comes first",
      why: "Busy listeners decide in the first sentence whether to keep listening. Lead with the conclusion, then the context.",
      passed: filled(map.core) && !preamble,
      detail: !filled(map.core) ? "Write the core message: the one thing they should remember." : preamble ? `The core message opens with “${preamble}”. Start with the conclusion instead.` : undefined,
    },
    {
      id: "core-length",
      title: `Core message in ${LIMITS.coreWords} words or fewer`,
      why: "If it doesn't fit in one breath, nobody will repeat it, and a message nobody repeats doesn't spread.",
      passed: coreWords > 0 && coreWords <= LIMITS.coreWords,
      detail: coreWords > LIMITS.coreWords ? `${coreWords} words. Cut ${coreWords - LIMITS.coreWords}.` : coreWords === 0 ? "No core message yet." : undefined,
    },
    {
      id: "three-points",
      title: "Exactly three supporting points",
      why: "Three is what people remember. Two feels thin; four or more gets lost.",
      passed: pointsFilled.length === 3,
      detail: pointsFilled.length === 3 ? undefined : `${pointsFilled.length} point${pointsFilled.length === 1 ? "" : "s"} written.`,
    },
    {
      id: "evidence",
      title: "Every point has evidence",
      why: "A point without a fact, figure or example is an opinion. Evidence is what makes the point credible.",
      passed: noEvidence.length === 0,
      detail: noEvidence.length ? `No evidence under point ${noEvidence.map(({ i }) => i + 1).join(", ")}.` : undefined,
    },
    {
      id: "carry-through",
      title: "The points carry the core message",
      why: "Each point should echo a key word from the core message. If one doesn't, it's probably a different message.",
      passed: filled(map.core) && disconnected.length === 0,
      detail: !filled(map.core) ? "Write the core message first." : disconnected.length ? `Point ${disconnected.map(({ i }) => i + 1).join(", ")} shares no key word with the core message.` : undefined,
    },
    {
      id: "jargon",
      title: "Plain language",
      why: "Jargon sounds like a plan without saying one. Say what you'll actually do.",
      passed: jargon.length === 0,
      detail: jargon.length ? `Found: ${jargon.join(", ")}.` : undefined,
    },
    {
      id: "if-asked",
      title: "Hard questions answered ahead of time",
      why: "The question you dread is the one you'll get. Write the answer before you're on the spot.",
      passed: answered.length > 0 && unanswered.length === 0,
      detail: answered.length === 0 ? "Add at least one tough question you expect." : unanswered.length ? `${unanswered.length} question${unanswered.length === 1 ? " has" : "s have"} no answer.` : undefined,
    },
  ];

  if (map.crisis) {
    const c = map.crisis;
    checks.push(
      {
        id: "crisis-honesty",
        title: "Say what you know and what you don't",
        why: "In a crisis, admitting what you don't know yet builds trust. Silence gets filled by rumour.",
        passed: c.know.some(filled) && c.dontKnow.some(filled),
        detail: !c.dontKnow.some(filled) ? "List at least one thing you don't know yet." : !c.know.some(filled) ? "List at least one thing you know." : undefined,
        crisisOnly: true,
      },
      {
        id: "crisis-one-voice",
        title: "One spokesperson, one holding statement",
        why: "When several people speak, small differences become the story. Every channel uses the same approved words.",
        passed: filled(c.spokesperson) && filled(c.holding),
        detail: !filled(c.spokesperson) ? "Name the one spokesperson." : !filled(c.holding) ? "Write the holding statement every channel will use." : undefined,
        crisisOnly: true,
      },
      {
        id: "crisis-next-update",
        title: "Say when you'll update next",
        why: "Speed matters more than completeness. The first statement goes out before every fact is in, with a time for the next one.",
        passed: filled(c.nextUpdate),
        detail: filled(c.nextUpdate) ? undefined : "Give a time for the next update.",
        crisisOnly: true,
      },
    );
  }

  return checks;
}

// ---------------------------------------------------------------- presets

export type Source = { label: string; href: string };

export type Preset = {
  id: "blank" | "nvidia" | "sunnylake";
  label: string;
  /** Shown above the map when the preset is loaded. */
  about?: string;
  sources?: Source[];
  map: MessageMap;
};

const nvidiaMap: MessageMap = {
  title: "NVIDIA Q2 fiscal 2027 earnings call",
  audience: {
    who: "Investors and analysts on the earnings call, and the reporters covering it.",
    cares: "Whether AI demand can last, and whether a beat is already priced in.",
    outcome: "Leave expecting next year to be bigger than they thought.",
  },
  core: "AI demand is still accelerating: we beat every estimate, and we expect about 70% revenue growth next year.",
  points: [
    {
      text: "Revenue beat every estimate this quarter.",
      evidence: ["Revenue $96.2B against $92.3B expected, up 106% from a year ago.", "Data Center $89.0B, up 117%."],
    },
    {
      text: "Our first full-year forecast: about 70% growth next year.",
      evidence: ["Analysts expected 44% for fiscal 2028.", "Next quarter guided to $108B, plus or minus 2%."],
    },
    {
      text: "Demand runs ahead of supply.",
      evidence: ["Supply, not demand, is the limit on growth.", "The outlook assumes no data-center revenue from China."],
    },
  ],
  ifAsked: [
    {
      q: "Is reported profit inflated by gains on your investments?",
      a: "Reported EPS of $2.46 includes those gains. Adjusted EPS of $2.22 is the operating business, and it beat estimates on its own.",
    },
    {
      q: "Why is gross margin guided down?",
      a: "We guided to 74.0%, plus or minus half a point, from 75.0%. We'll walk through the cost drivers now rather than leave it to guesswork.",
    },
  ],
  crisis: null,
};

const sunnylakeMap: MessageMap = {
  title: "Sunnylake Hospital: first media briefing after the cyberattack",
  audience: {
    who: "Patients, families and the community, reached through local and national media.",
    cares: "Is the hospital safe and open? Is my information safe? What should I do now?",
    outcome: "Trust that patients are safe, and know exactly where to go and whom to call.",
  },
  core: "Sunnylake is open, patient safety comes first, and we will tell you what we know as soon as we know it.",
  points: [
    {
      text: "Patient safety comes first in every decision.",
      evidence: [
        "The emergency room is open for life-threatening emergencies.",
        "ICU patients stay with us, because moving them now is riskier than staying.",
        "Staff work from paper records, and every medication and allergy is checked by hand.",
        "Elective surgeries are postponed, and non-critical ambulances go to nearby hospitals.",
      ],
    },
    {
      text: "We moved fast to keep patients safe and brought in help.",
      evidence: [
        "We notified the FBI right away and are working closely with them.",
        "Outside cybersecurity experts are securing and restoring our systems.",
        "Our board and staff are briefed, and doctors are briefing patients and families directly.",
      ],
    },
    {
      text: "We will tell you what we know, and what we don't.",
      evidence: [
        "It's too early to give a restoration date, and we won't give one we can't stand behind.",
        "If any patient information was accessed, we will tell those patients directly.",
        "Next briefing: 6:00 p.m. today, here at the hospital.",
      ],
    },
  ],
  ifAsked: [
    { q: "Are you paying the ransom?", a: "We're working with the FBI and our advisers on every option to restore care safely. I won't discuss the details of an active criminal investigation." },
    { q: "Was patient data stolen?", a: "We're investigating. If any information was accessed, we'll contact those patients directly." },
    { q: "Has a patient been harmed?", a: "We know of one incident involving a patient's medication. That patient is receiving care, and we've added a hand-check on every medication and allergy. To protect their privacy, I can't share more." },
    { q: "Did IT cost cuts or a contractor cause this?", a: "We're reviewing all contractor and staffing decisions with the FBI, and I can't comment on an open investigation." },
    { q: "Who did this?", a: "That's for the FBI. We're giving them everything they need." },
  ],
  crisis: {
    stakeholders: [
      { who: "Board", needs: "What happened, the plan, the security upgrades, and oversight of the internal investigation." },
      { who: "Staff", needs: "Why systems are down, the paper-record plan, a warning about calls or emails from the attackers, and to say nothing outside the hospital." },
      { who: "Patients and families", needs: "Doctors brief them directly; a hotline and a lobby desk staffed around the clock; letters if records were exposed." },
      { who: "FBI", needs: "Everything we know, access to the premises, and added on-site security." },
      { who: "Insurer and counsel", needs: "Told first, before any decision on the ransom." },
      { who: "Suppliers", needs: "Extra supplies for manual care and confirmed medication deliveries." },
      { who: "Media", needs: "A holding statement now, then regular briefings once facts are verified." },
    ],
    know: [
      "A criminal cyberattack took the network offline on Monday morning.",
      "The ER is open, and downtime procedures are running.",
      "The FBI and outside experts are engaged.",
    ],
    dontKnow: ["When systems will be fully restored.", "Whether any patient information was accessed.", "Who is responsible."],
    nextUpdate: "6:00 p.m. today, at the hospital.",
    spokesperson: "Paul, the CEO. Nobody else speaks for the hospital.",
    holding:
      "Sunnylake Hospital is open, and patient safety comes first. A criminal cyberattack has taken our computer network offline. Our emergency room is open for life-threatening emergencies. We have notified the FBI and brought in outside experts. We will share more at 6:00 p.m. today.",
  },
};

export const presets: Preset[] = [
  {
    id: "sunnylake",
    label: "Sunnylake crisis",
    about:
      "Sunnylake is a hospital in a Harvard Business Review case. Attackers lock its network and demand a ransom, and the CEO has hours to keep patients safe and decide what to tell everyone. Our team's memo led with the bottom line and a recommendation. These are the CEO talking points I wrote from it.",
    sources: [{ label: "Eisenmann, “When Hackers Turn to Blackmail” (HBR case, 2009)", href: "https://hbr.org/2009/10/when-hackers-turn-to-blackmail-2" }],
    map: sunnylakeMap,
  },
  {
    id: "nvidia",
    label: "NVIDIA earnings",
    about:
      "The message NVIDIA's Q2 fiscal 2027 call carried, mapped after the fact from our team's case study. The two “if asked” answers cover the questions our team thought NVIDIA left open.",
    sources: [nvidia.release, nvidia.transcript, nvidia.cnbcForecast],
    map: nvidiaMap,
  },
  { id: "blank", label: "Blank", map: blankMap() },
];

export function preset(id: Preset["id"]): Preset {
  return presets.find((p) => p.id === id)!;
}
