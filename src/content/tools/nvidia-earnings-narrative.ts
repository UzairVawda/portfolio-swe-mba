// NVIDIA Earnings Narrative: one earnings cycle, step by step.
//
// Built from our BUS 9558 team deck (Q2 fiscal 2027, reported Aug 26, 2026).
// Every figure was checked against a public source before it went in, and
// every step carries the links. Claims from the deck that could not be
// sourced were left out rather than softened.
//
// Media coverage is paraphrased. Direct quotes stay under 15 words, at most
// one per source.

export type Source = { label: string; href: string };

export type Figure = {
  label: string;
  value: string;
  /** Against what: the estimate, the prior year, the market. */
  context?: string;
};

export type Step = {
  id: string;
  /** ISO date the step happened, or started. */
  date: string;
  /** Short date label shown on the timeline. */
  when: string;
  title: string;
  /** The part of the presentation Uzair gave. Exactly one step. */
  mine?: boolean;
  figures: Figure[];
  /** What NVIDIA chose to stress. */
  said: string;
  /** What the coverage led with. */
  reported: string;
  /** How the stock moved. */
  reaction: string;
  /** Our team's read on the communication. */
  assessment: string;
  sources: Source[];
};

/** [ISO date, NVDA close, Nasdaq Composite close], oldest first. */
export type PriceRow = readonly [string, number, number];

export const src = {
  release: {
    label: "NVIDIA Q2 FY27 press release",
    href: "https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-second-quarter-fiscal-2027",
  },
  tenQ: {
    label: "NVIDIA Q2 FY27 Form 10-Q",
    href: "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000075/nvda-20260726.htm",
  },
  transcript: {
    label: "Q2 FY27 earnings call transcript",
    href: "https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf",
  },
  yahoo: {
    label: "Yahoo Finance: results against estimates",
    href: "https://finance.yahoo.com/markets/stocks/article/nvidia-tops-q2-expectations-offers-strong-q3-outlook-revenue-96-billion-112502189.html",
  },
  cnbcForecast: {
    label: "CNBC: the 70% growth forecast",
    href: "https://www.cnbc.com/2026/08/26/nvidia-70percent-growth-forecast-puts-it-on-track-to-be-tech-no-2-company.html",
  },
  cnbcNextDay: {
    label: "CNBC: the next-day move",
    href: "https://www.cnbc.com/2026/08/27/nvidia-nvda-q2-earnings.html",
  },
  cnbcCramer: {
    label: "CNBC: Jim Cramer interviews Jensen Huang",
    href: "https://www.cnbc.com/video/2026/08/26/watch-jim-cramers-full-interview-with-nvidia-ceo-jensen-huang.html",
  },
  kiplinger: {
    label: "Kiplinger: earnings live coverage",
    href: "https://www.kiplinger.com/investing/live/nvidia-earnings-live-updates-and-commentary-august-2026",
  },
  nvdaPrices: {
    label: "Yahoo Finance: NVDA daily prices",
    href: "https://finance.yahoo.com/quote/NVDA/history/",
  },
  ixicPrices: {
    label: "Yahoo Finance: Nasdaq Composite daily prices",
    href: "https://finance.yahoo.com/quote/%5EIXIC/history/",
  },
} as const satisfies Record<string, Source>;

export const priceSources: Source[] = [src.nvdaPrices, src.ixicPrices];

// Daily closes, May 29 to Sept 4, 2026. Read off Yahoo Finance on
// Dec 13, 2026. The chart indexes both series to May 29 = 100.
export const prices: PriceRow[] = [
  ["2026-05-29", 211.14, 26972.62],
  ["2026-06-01", 224.36, 27086.81],
  ["2026-06-02", 222.82, 27093.90],
  ["2026-06-03", 214.75, 26853.98],
  ["2026-06-04", 218.66, 26830.96],
  ["2026-06-05", 205.10, 25709.43],
  ["2026-06-08", 208.64, 25929.66],
  ["2026-06-09", 208.19, 25678.82],
  ["2026-06-10", 200.42, 25169.50],
  ["2026-06-11", 204.87, 25809.66],
  ["2026-06-12", 205.19, 25888.84],
  ["2026-06-15", 212.45, 26683.94],
  ["2026-06-16", 207.41, 26376.34],
  ["2026-06-17", 204.65, 26021.66],
  ["2026-06-18", 210.69, 26517.93],
  ["2026-06-22", 208.65, 26166.60],
  ["2026-06-23", 200.04, 25587.04],
  ["2026-06-24", 199.00, 25476.64],
  ["2026-06-25", 195.74, 25358.60],
  ["2026-06-26", 192.53, 25297.62],
  ["2026-06-29", 194.97, 25820.14],
  ["2026-06-30", 200.09, 26213.72],
  ["2026-07-01", 197.58, 26040.03],
  ["2026-07-02", 194.83, 25832.67],
  ["2026-07-06", 195.55, 26121.16],
  ["2026-07-07", 196.93, 25818.69],
  ["2026-07-08", 204.12, 25870.65],
  ["2026-07-09", 202.78, 26206.89],
  ["2026-07-10", 210.96, 26281.61],
  ["2026-07-13", 203.53, 25873.18],
  ["2026-07-14", 211.80, 26107.01],
  ["2026-07-15", 212.50, 26269.23],
  ["2026-07-16", 207.40, 25881.95],
  ["2026-07-17", 202.81, 25520.24],
  ["2026-07-20", 203.28, 25508.07],
  ["2026-07-21", 207.29, 25837.21],
  ["2026-07-22", 212.06, 25690.90],
  ["2026-07-23", 208.76, 25137.69],
  ["2026-07-24", 206.84, 24975.82],
  ["2026-07-27", 196.51, 24932.08],
  ["2026-07-28", 197.01, 24876.91],
  ["2026-07-29", 190.01, 24442.94],
  ["2026-07-30", 195.04, 25122.18],
  ["2026-07-31", 200.75, 25373.85],
  ["2026-08-03", 206.64, 25913.90],
  ["2026-08-04", 211.94, 26584.99],
  ["2026-08-05", 219.22, 26363.44],
  ["2026-08-06", 218.99, 26348.35],
  ["2026-08-07", 223.96, 26690.62],
  ["2026-08-10", 217.55, 26605.36],
  ["2026-08-11", 217.50, 26445.45],
  ["2026-08-12", 224.09, 26588.49],
  ["2026-08-13", 225.30, 26803.03],
  ["2026-08-14", 225.16, 26729.16],
  ["2026-08-17", 225.01, 26644.91],
  ["2026-08-18", 219.74, 26289.71],
  ["2026-08-19", 217.56, 26331.09],
  ["2026-08-20", 216.85, 26067.17],
  ["2026-08-21", 214.72, 26180.46],
  ["2026-08-24", 208.48, 25980.19],
  ["2026-08-25", 213.05, 26151.30],
  ["2026-08-26", 209.66, 26130.20],
  ["2026-08-27", 227.98, 26541.35],
  ["2026-08-28", 217.55, 26402.42],
  ["2026-08-31", 220.78, 26370.89],
  ["2026-09-01", 217.44, 26099.77],
  ["2026-09-02", 224.41, 26217.83],
  ["2026-09-03", 228.45, 26584.06],
  ["2026-09-04", 230.36, 26506.99],
];

/** Percentage change in a series between two trading days, one decimal. */
export function move(series: "nvda" | "nasdaq", from: string, to: string): number {
  const column = series === "nvda" ? 1 : 2;
  const at = (date: string) => {
    const row = prices.find((candidate) => candidate[0] === date);
    if (!row) throw new Error(`No price for ${date}`);
    return row[column];
  };
  return Math.round((at(to) / at(from) - 1) * 1000) / 10;
}

const signed = (value: number) => `${value > 0 ? "+" : value < 0 ? "−" : ""}${Math.abs(value).toFixed(1)}%`;

export const narrative = {
  quarter: "Q2 fiscal 2027",
  quarterNote:
    "NVIDIA's fiscal year runs February to January, so Q2 fiscal 2027 is May to July 2026.",
  presented: "2026-11-12",
  intro:
    "Our team followed NVIDIA all semester and presented on its most recent quarter: the results, the coverage, the stock, and how well the company told the story. The numbers beat every estimate. What moved the stock was the story leadership told about the next year.",
  lesson:
    "The release and the call carried the same numbers. The stock slipped on one and jumped on the other. The difference was the narrative: a first-ever year-ahead forecast, one line repeated everywhere, and a plain answer to the question investors were asking.",
  disclaimer:
    "A class case study, not investment advice. Stock figures cover May 29 to Sept 4, 2026.",
};

export const steps: Step[] = [
  {
    id: "run-up",
    date: "2026-08-17",
    when: "Aug 17–26",
    title: "The run-up",
    figures: [
      {
        label: "NVDA, 7 trading days",
        value: signed(move("nvda", "2026-08-17", "2026-08-26")),
        context: `Nasdaq ${signed(move("nasdaq", "2026-08-17", "2026-08-26"))}`,
      },
      {
        label: "NVDA since May 29",
        value: signed(move("nvda", "2026-05-29", "2026-08-26")),
        context: `Nasdaq ${signed(move("nasdaq", "2026-05-29", "2026-08-26"))}`,
      },
    ],
    said: "Nothing new. Companies go quiet before results, so the story belonged to everyone else.",
    reported:
      "Worry about circular deals: NVIDIA investing in and backing the customers who buy its chips.",
    reaction:
      "Over the summer NVDA held up better than the Nasdaq. Then it slid in the week and a half before the report, far more than the market did.",
    assessment:
      "When a company is silent, the market fills the gap. The question NVIDIA had to answer was set before it said a word.",
    sources: [src.nvdaPrices, src.ixicPrices, src.kiplinger],
  },
  {
    id: "release",
    date: "2026-08-26",
    when: "Aug 26, after the close",
    title: "The release",
    mine: true,
    figures: [
      { label: "Revenue", value: "$96.2B", context: "est. $92.3B · up 106% from a year ago" },
      { label: "Data Center", value: "$89.0B", context: "est. $85.8B · up 117%" },
      { label: "Adjusted EPS", value: "$2.22", context: "est. $2.09 · up 120%" },
      { label: "Gross margin", value: "75.0%", context: "guided to 74.0% next quarter" },
      { label: "Q3 revenue outlook", value: "$108B ±2%", context: "no China data-center revenue assumed" },
      { label: "Returned to shareholders", value: "~$26B", context: "buybacks and dividends" },
    ],
    said: "Jensen Huang called it AI's inflection point and boiled the quarter down to one line: “Now, compute is revenue.”",
    reported:
      "First reports led with a clean beat on every line, and with the stock slipping in after-hours trading anyway.",
    reaction:
      "Shares dipped after the release. A beat was already priced in.",
    assessment:
      "Strong numbers, clearly laid out, but nothing investors didn't expect. The release alone didn't sell the story.",
    sources: [src.release, src.tenQ, src.yahoo],
  },
  {
    id: "call",
    date: "2026-08-26",
    when: "Aug 26, 5 p.m. ET",
    title: "The call",
    figures: [
      { label: "Fiscal 2028 revenue growth", value: "~70%", context: "analysts expected 44% (LSEG)" },
      { label: "Year-ahead outlook", value: "First ever", context: "NVIDIA had only guided one quarter out" },
    ],
    said: "CFO Colette Kress gave NVIDIA's first full-year forecast. Huang said demand runs well above that, and supply is the limit.",
    reported:
      "The story flipped within about an hour: from shares slipping despite a beat, to a blowout forecast that puts NVIDIA on track to be tech's No. 2 company by revenue.",
    reaction:
      "Shares rose more than 7% in premarket trading the next morning.",
    assessment:
      "The biggest win of the quarter. It moved the question from “can this last?” to “how big can this get?” The same line ran through the release, the call and Huang's CNBC interview that night.",
    sources: [src.transcript, src.cnbcForecast, src.cnbcCramer, src.yahoo],
  },
  {
    id: "next-day",
    date: "2026-08-27",
    when: "Aug 27",
    title: "The market's verdict",
    figures: [
      {
        label: "NVDA",
        value: signed(move("nvda", "2026-08-26", "2026-08-27")),
        context: `Nasdaq ${signed(move("nasdaq", "2026-08-26", "2026-08-27"))}`,
      },
      { label: "Market value added", value: "~$440B", context: "in one trading day" },
    ],
    said: "No new statement. The call had already done the work.",
    reported:
      "Coverage framed it as blowout earnings restoring confidence in AI demand, with the forecast, not the quarter, as the reason.",
    reaction:
      "NVDA closed up nearly 9% while the Nasdaq rose under 2%. Most of the move was NVIDIA's own.",
    assessment:
      "Everyone expected a beat. The forward guidance is what turned it into a nearly 9% day.",
    sources: [src.nvdaPrices, src.ixicPrices, src.cnbcNextDay],
  },
  {
    id: "open-questions",
    date: "2026-08-28",
    when: "What stayed open",
    title: "What was weaker",
    figures: [
      { label: "GAAP EPS", value: "$2.46", context: "vs. $2.22 adjusted; gains on investments" },
      { label: "Next-quarter gross margin", value: "74.0% ±0.5", context: "down from 75.0%" },
    ],
    said: "Gains on NVIDIA's investments lifted reported profit, and margins were guided lower. Neither got much explanation.",
    reported:
      "Cautious notes focused on how NVIDIA finances and backs its customers, and on rising memory costs.",
    reaction:
      "None in the moment. These are the questions that come back when the growth story wobbles.",
    assessment:
      "Clearer answers here would have closed the gaps critics kept pointing at. A strong story still needs its weak spots addressed head-on.",
    sources: [src.release, src.kiplinger],
  },
];
