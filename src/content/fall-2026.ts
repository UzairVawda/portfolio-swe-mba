// Fall 2026 at Baruch: the three classes behind the first class tools, what
// each one taught, and who built the team project with me.
//
// The tool pages read everything from here. Course takeaways are data, not
// JSX, so a reworded lesson is a one-line edit and the page template cannot
// drift between tools. Source of truth for the copy: src/app/tools/CLAUDE.md.

export const TERM = "Fall 2026";

export type CourseCode = "CIS 9000" | "CIS 9340" | "BUS 9558";

export type Takeaway = {
  /** The lesson in one sentence. Always visible. */
  headline: string;
  /** Two or three sentences that unpack the headline. */
  detail: string;
  /** Where the lesson came from: readings, cases, our own project. */
  proofPoints: string[];
  /** What I would do differently because of it. */
  soWhat: string;
  /** Authors and works this takeaway leans on, credited on the page. */
  credits?: string[];
};

export type Course = {
  code: CourseCode;
  /** The semester I took it, e.g. "Fall 2026". The /tools index groups by it. */
  term: string;
  name: string;
  /** Everyone on the team project, in alphabetical order by last name. */
  team: string[];
  /** Exactly three, in the order the page shows them. */
  takeaways: [Takeaway, Takeaway, Takeaway];
};

export const courses: Record<CourseCode, Course> = {
  "CIS 9000": {
    code: "CIS 9000",
    term: TERM,
    name: "IT Strategy",
    team: ["Baxter Norman", "Guadalupe Torres", "Uzair Vawda"],
    takeaways: [
      {
        headline: "IT creates value only when it changes how the business works.",
        detail:
          "Technology alone is rarely an advantage. Piccoli defines an information system as technology plus people, processes and structure; the value comes from the change, not the purchase.",
        proofPoints: [
          "Carr's \"IT Doesn't Matter\" against Andreessen's \"software is eating the world.\"",
          "Zara wins on fast, data-driven fulfillment, not on its systems.",
          "Capital One treats cloud as a qualifier and wins on in-house engineering and agile product teams.",
        ],
        soWhat:
          "Ask what the technology lets you do differently that a rival can't easily copy: Piccoli's barriers to erosion.",
        credits: ["Piccoli", "Carr", "Andreessen"],
      },
      {
        headline:
          "Technology decisions are business decisions, and executives can't hand them off.",
        detail:
          "Leaders own the calls that set direction: priorities, how much to spend, how much risk to accept. IT owns how those get carried out.",
        proofPoints: [
          "Ross & Weill's six decisions IT shouldn't make alone.",
          "Jim Barton's year in Adventures of an IT Leader, from Mandatory/ROI/OCI priorities to sole budget control to completed staff work.",
          "The security cost curve, where the right level of risk is a business choice.",
          "Target met the card-industry rules and was still breached.",
        ],
        soWhat:
          "The best tech leaders translate trade-offs into business terms and bring finished recommendations, not open problems.",
        credits: ["Ross & Weill", "Austin, Nolan & O'Donnell"],
      },
      {
        headline:
          "Every tech bet is a trade-off under uncertainty, and the costs hide until they don't.",
        detail:
          "Complexity, technical debt and outside dependencies build up quietly, then show up all at once.",
        proofPoints: [
          "The Southwest meltdown: technical debt, and risk pushed onto others.",
          "IVK's ocean-liner systems: unchecked variety kills agility.",
          "Wayner's many projects under one name.",
          "Thompson's opportunity cost of scarce AI computing power.",
          "Williams's poker lesson: judge a decision by its reasoning, not its outcome.",
        ],
        soWhat:
          "Make the hidden costs visible early, and judge bets by their process, not their luck.",
        credits: ["Wayner", "Thompson", "Williams"],
      },
    ],
  },
  "CIS 9340": {
    code: "CIS 9340",
    term: TERM,
    name: "Database Management Systems",
    team: [
      "Samba Ba",
      "Matthew Dikman",
      "Terrell Murphy",
      "Michael Reyes",
      "Uzair Vawda",
    ],
    takeaways: [
      {
        headline: "Good databases are designed before they're built.",
        detail:
          "The ERD shapes everything that follows. Deciding the entities, their relationships and the cardinalities settles which tables exist and how they connect.",
        proofPoints: [
          "In our project, changing the Recertification–IncomeRecord relationship from many-to-many to one-to-many changed the whole table design.",
        ],
        soWhat:
          "Turning a vague business problem into clear relationship sentences is the hardest and most valuable step.",
      },
      {
        headline: "Normalization keeps data trustworthy.",
        detail:
          "Functional dependencies show what depends on what. Taking each table through 1NF, 2NF, 3NF and BCNF removes repeated data and the update errors it causes.",
        proofPoints: [
          "ZipCode → Borough was a real hidden transitive dependency in our schema.",
          "Our Unit table taught a subtler lesson: an alternate candidate key is not a reason to split a table.",
        ],
        soWhat:
          "Check each determinant against the keys instead of declaring a table \"in BCNF.\"",
      },
      {
        headline: "SQL turns stored data into business answers.",
        detail:
          "Primary and foreign key constraints let the database protect its own integrity. Joins, GROUP BY/HAVING and subqueries answer real questions: who qualifies, who owes rent, which units sit empty.",
        proofPoints: [
          "A foreign key rejects a lease for a unit that doesn't exist, before bad data gets in.",
        ],
        soWhat:
          "A well-designed database lets a business answer operational questions in seconds instead of digging through spreadsheets.",
      },
    ],
  },
  "BUS 9558": {
    code: "BUS 9558",
    term: TERM,
    name: "Strategic Business Communication",
    team: [
      "Zainab Barko",
      "Kathryn Blitz",
      "Steven Chang",
      "Albert Chen",
      "Toby Chen",
      "Uzair Vawda",
    ],
    takeaways: [
      {
        headline: "Start with the audience and one core message.",
        detail:
          "Good business communication is planned, not improvised. Decide who you're talking to and what they need, then build a message map: one core message, three supporting points, evidence for each.",
        proofPoints: [
          "Memos and talking points follow the same discipline: bottom line first, \"if asked\" answers prepared ahead of time.",
          "Our Sunnylake talking points and DoD-style memo were built that way.",
        ],
        soWhat:
          "Write the one sentence you want remembered before you write anything else.",
      },
      {
        headline: "In a crisis, speed, honesty and one voice matter most.",
        detail:
          "The Sunnylake ransomware case showed that how leaders communicate matters as much as the decision itself.",
        proofPoints: [
          "Act quickly, and tell staff, patients, the FBI and the insurer what you know and what you don't.",
          "Every spokesperson gives the same message, so trust isn't lost to confusion or rumours.",
        ],
        soWhat:
          "The first statement goes out before every fact is in, and every channel says the same thing.",
      },
      {
        headline: "Communication shapes how results are perceived.",
        detail:
          "Following NVIDIA all semester showed that the same earnings numbers land differently depending on the narrative around them.",
        proofPoints: [
          "What leadership emphasises on the call, how it frames guidance and risk, and how the media retells it all shape investor reaction.",
        ],
        soWhat:
          "Credibility comes from a consistent, authentic story backed by results.",
        credits: ["Mai & Akerson, The Leader as Communicator"],
      },
    ],
  },
};

export type ClassTool = {
  /** Folder name under src/app/tools/ and the URL segment. */
  slug: string;
  course: CourseCode;
  /** Tools in the same wave ship together and share one LinkedIn post. */
  wave: 1 | 2;
  title: string;
  /** One line under the title, and the link-preview subtitle. */
  description: string;
  /** What a visitor gets: something to use, or a story to read. */
  kind: "interactive" | "case-study";
  /** ISO date the tool was published. Orders the /tools index, newest first. */
  date: string;
};

// Every class tool that has, or will have, its own folder under
// src/app/tools/. The generic /tools/[slug] route skips these slugs, so the
// dedicated page is the only thing that ever renders at that URL.
export const classTools: ClassTool[] = [
  {
    slug: "affordable-housing-db",
    course: "CIS 9340",
    wave: 1,
    title: "Affordable Housing Database",
    description:
      "How our team designed, normalized and queried a housing database.",
    kind: "case-study",
    date: "2026-12-13",
  },
  {
    slug: "normalization-checker",
    course: "CIS 9340",
    wave: 2,
    title: "Normalization Checker",
    description:
      "Find any table's keys, normal form and BCNF split.",
    kind: "interactive",
    date: "2026-12-13",
  },
  {
    slug: "nvidia-earnings-narrative",
    course: "BUS 9558",
    wave: 1,
    title: "NVIDIA Earnings Narrative",
    description:
      "One NVIDIA earnings report, and the story that moved the stock.",
    kind: "case-study",
    date: "2026-12-13",
  },
  {
    slug: "it-bet-evaluator",
    course: "CIS 9000",
    wave: 2,
    title: "IT Bet Evaluator",
    description:
      "Check whether a company's IT bets fit its strategy.",
    kind: "interactive",
    date: "2026-12-13",
  },
  {
    slug: "thredup-it-strategy",
    course: "CIS 9000",
    wave: 2,
    title: "ThredUp IT Strategy",
    description:
      "Our review of ThredUp's IT bets: what to back, test and cut.",
    kind: "case-study",
    date: "2026-12-13",
  },
  {
    slug: "message-map-builder",
    course: "BUS 9558",
    wave: 2,
    title: "Message Map Builder",
    description:
      "Plan a message: one core idea, three points, the evidence.",
    kind: "interactive",
    date: "2026-12-13",
  },
];

export const dedicatedToolSlugs: ReadonlySet<string> = new Set(
  classTools.map((tool) => tool.slug),
);

/** Looks a class tool up by slug. Throws, because a typo here is a build bug. */
export function classTool(slug: string): ClassTool {
  const tool = classTools.find((candidate) => candidate.slug === slug);
  if (!tool) throw new Error(`No class tool with slug "${slug}"`);
  return tool;
}
