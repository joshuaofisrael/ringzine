import { formatDisplayDate } from "./dates.js";

export const CHAMPIONSHIPS_AS_OF = "2026-12-23";

const DAY_MS = 24 * 60 * 60 * 1000;

export function daysHeld(startIso, asOfIso = CHAMPIONSHIPS_AS_OF) {
  const start = Date.parse(`${startIso}T00:00:00Z`);
  const end = Date.parse(`${asOfIso}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end < start) return 0;
  return Math.round((end - start) / DAY_MS);
}

export function formatDays(count) {
  const days = Number(count) || 0;
  return days === 1 ? "1 day" : `${days} days`;
}

const TITLE_STORY =
  /\b(Undisputed WWE Championship|WWE Championship|World Heavyweight Championship|AEW World Championship|WWE Women's Championship|Women's World Championship|world title|title change|championship)\b/i;

export function isTitleStory(post) {
  const data = post?.data || post || {};
  const haystack = [data.title, data.summary, data.description, ...(data.tags || [])]
    .filter(Boolean)
    .join(" ");
  return TITLE_STORY.test(haystack);
}

export function titleStories(posts, limit = 8) {
  return (posts || []).filter(isTitleStory).slice(0, Number(limit) || 8);
}

function source(title, url, publisher, date) {
  return { title, url, publisher, date };
}

export const championshipSources = {
  wweUndisputedHistory: source(
    "Undisputed WWE Championship title history",
    "https://www.wwe.com/titlehistory/wwe-championship",
    "WWE",
    "2026-12-22",
  ),
  wweWorldHistory: source(
    "World Heavyweight Championship title history",
    "https://www.wwe.com/classics/titlehistory/world-heavyweight-championship",
    "WWE",
    "2026-12-22",
  ),
  wweWomensHistory: source(
    "WWE Women's Championship title history",
    "https://www.wwe.com/classics/titlehistory/wwe-womens-championship",
    "WWE",
    "2026-12-22",
  ),
  aewWorldHistory: source(
    "AEW World Championship History",
    "https://www.allelitewrestling.com/aew-world-championship-history",
    "AEW",
    "2026-12-22",
  ),
};

export const championships = [
  {
    id: "undisputed-wwe",
    name: "Undisputed WWE Championship",
    shortName: "Undisputed WWE Title",
    promotion: "WWE",
    historyUrl: championshipSources.wweUndisputedHistory.url,
    current: {
      holder: "Sami Zayn",
      reignStart: "2026-09-11",
      event: "SmackDown in Mexico City",
      how: "Beat CM Punk to start a second reign with the title.",
      note: "WWE still lists Sami Zayn as champion after his December 12 defense.",
    },
    defenses: [
      {
        date: "2026-09-18",
        opponent: "Kevin Owens",
        event: "SmackDown",
        result: "Zayn kept the title after CM Punk struck Owens with the championship.",
        source: source(
          "SmackDown results, Sept. 18, 2026",
          "https://www.wwe.com/shows/smackdown/2026-09-18/smackdown-results-sept-18-2026",
          "WWE",
          "2026-09-18",
        ),
      },
      {
        date: "2026-10-26",
        opponent: "Je'Von Evans",
        event: "Raw",
        result: "Zayn kept the title with a Helluva Kick after ringside interference.",
        source: source(
          "Raw results, Oct. 26, 2026",
          "https://www.wwe.com/shows/raw/2026-10-26/results",
          "WWE",
          "2026-10-26",
        ),
        ringzine: "/articles/2026-10-27-wwe-raw-results-october-26-2026/",
      },
      {
        date: "2026-10-30",
        opponent: "Trick Williams",
        event: "SmackDown",
        result: "The match was restarted under No Disqualification rules. Zayn kept the title.",
        source: source(
          "SmackDown results, Oct. 30, 2026",
          "https://www.wwe.com/shows/smackdown/2026-10-30/results",
          "WWE",
          "2026-10-30",
        ),
        ringzine: "/articles/2026-10-31-wwe-smackdown-results-october-30-2026/",
      },
      {
        date: "2026-12-12",
        opponent: "Kevin Owens",
        event: "Wrestlepalooza in Perth",
        result: "Zayn kept the title with a backslide after Johnny Gargano and Candice LeRae interfered.",
        source: source(
          "Complete Wrestlepalooza Perth results",
          "https://www.wwe.com/shows/wrestlepalooza/2026/full-wrestlemania-perth-results",
          "WWE",
          "2026-12-12",
        ),
      },
    ],
    reigns: [
      {
        holder: "Sami Zayn",
        start: "2026-09-11",
        end: null,
        event: "SmackDown",
        detail: "Beat CM Punk. This is his second reign, after a nine day run in the summer.",
        source: championshipSources.wweUndisputedHistory,
      },
      {
        holder: "CM Punk",
        start: "2026-07-06",
        end: "2026-09-11",
        days: 66,
        event: "Listed on WWE title history",
        detail: "WWE lists Punk as champion from July 6 until Zayn beat him on September 11.",
        source: championshipSources.wweUndisputedHistory,
      },
      {
        holder: "Sami Zayn",
        start: "2026-06-27",
        end: "2026-07-06",
        days: 9,
        event: "Listed on WWE title history",
        detail: "WWE lists a first Zayn reign of nine days before Punk took the title.",
        source: championshipSources.wweUndisputedHistory,
      },
      {
        holder: "Cody Rhodes",
        start: "2026-03-06",
        end: "2026-06-27",
        days: 112,
        event: "Listed on WWE title history",
        detail: "WWE lists Rhodes as champion from March 6 until June 27.",
        source: championshipSources.wweUndisputedHistory,
      },
    ],
    winSource: source(
      "SmackDown results, Sept. 11, 2026",
      "https://www.wwe.com/shows/smackdown/2026-09-11/results",
      "WWE",
      "2026-09-11",
    ),
  },
  {
    id: "world-heavyweight",
    name: "World Heavyweight Championship",
    shortName: "World Heavyweight Title",
    promotion: "WWE",
    historyUrl: championshipSources.wweWorldHistory.url,
    current: {
      holder: "Roman Reigns",
      reignStart: "2026-04-19",
      event: "WrestleMania 42",
      how: "Beat CM Punk in the Sunday main event.",
      note: "WWE still lists Roman Reigns as champion. On the December 21 Raw, Royce Keys beat Solo Sikoa in a match WWE described as deciding who would possess Reigns' title. That result did not change the official champion.",
    },
    defenses: [
      {
        date: "2026-05-09",
        opponent: "Jacob Fatu",
        event: "Backlash",
        result: "Reigns kept the title with a Spear.",
        source: source(
          "Complete WWE Backlash results",
          "https://www.wwe.com/shows/backlash/2026/results",
          "WWE",
          "2026-05-09",
        ),
      },
      {
        date: "2026-05-31",
        opponent: "Jacob Fatu",
        event: "Clash in Italy, Tribal Combat",
        result: "Reigns kept the title and remained Tribal Chief.",
        source: source(
          "Complete WWE Clash in Italy results",
          "https://www.wwe.com/shows/wwe-clash-in-italy/wwe-clash-in-italy-2026/results",
          "WWE",
          "2026-05-31",
        ),
      },
      {
        date: "2026-08-02",
        opponent: "Seth Rollins",
        event: "SummerSlam",
        result: "Reigns kept the title after three Spears in the main event.",
        source: source(
          "Complete Sunday SummerSlam results",
          "https://www.wwe.com/shows/summerslam/sunday-2026/results",
          "WWE",
          "2026-08-02",
        ),
      },
      {
        date: "2026-09-14",
        opponent: "Penta",
        event: "Raw in Mexico City",
        result: "Reigns kept the title with a Spear.",
        source: source(
          "Raw results, Sept. 14, 2026",
          "https://www.wwe.com/shows/raw/2026-09-14/results",
          "WWE",
          "2026-09-14",
        ),
      },
      {
        date: "2026-10-10",
        opponent: "LA Knight",
        event: "Money in the Bank",
        result: "Reigns kept the title. This is the last listed defense of the reign.",
        source: source(
          "Complete Money in the Bank 2026 results",
          "https://www.wwe.com/shows/moneyinthebank/2026/results",
          "WWE",
          "2026-10-10",
        ),
      },
    ],
    reigns: [
      {
        holder: "Roman Reigns",
        start: "2026-04-19",
        end: null,
        event: "WrestleMania 42",
        detail: "Beat CM Punk. WWE still lists Reigns as champion.",
        source: championshipSources.wweWorldHistory,
      },
      {
        holder: "CM Punk",
        start: "2025-11-01",
        end: "2026-04-19",
        days: 169,
        event: "Listed on WWE title history",
        detail: "WWE lists Punk as champion from November 1, 2025, until WrestleMania 42.",
        source: championshipSources.wweWorldHistory,
      },
    ],
    winSource: source(
      "WrestleMania 42 Sunday results",
      "https://www.wwe.com/shows/wrestlemania/wrestlemania-sunday-2026",
      "WWE",
      "2026-04-19",
    ),
    extraSources: [
      source(
        "Raw results, Dec. 21, 2026",
        "https://www.wwe.com/shows/raw/2026-12-21/results",
        "WWE",
        "2026-12-21",
      ),
    ],
  },
  {
    id: "aew-world",
    name: "AEW World Championship",
    shortName: "AEW World Title",
    promotion: "AEW",
    historyUrl: championshipSources.aewWorldHistory.url,
    current: {
      holder: "MJF",
      reignStart: "2026-12-19",
      event: "Worlds End in Minneapolis",
      how: "Beat Kyle Fletcher in a ladder match for the vacant title. AEW lists this as his fourth reign.",
      note: "AEW has booked Konosuke Takeshita to challenge MJF on the January 1 Dynamite.",
    },
    defenses: [],
    reigns: [
      {
        holder: "MJF",
        start: "2026-12-19",
        end: null,
        event: "Worlds End",
        detail: "Won the vacant title in a ladder match against Kyle Fletcher.",
        source: championshipSources.aewWorldHistory,
      },
      {
        holder: "Vacant",
        start: "2026-12-02",
        end: "2026-12-19",
        days: 17,
        event: "Dynamite",
        detail: "Will Ospreay gave up the title after he was not medically cleared. The belt stayed vacant until Worlds End.",
        source: source(
          "Will Ospreay Relinquishes AEW World Championship",
          "https://www.allelitewrestling.com/news/breaking-news-will-ospreay-relinquishes-aew-world-championship",
          "AEW",
          "2026-12-02",
        ),
      },
      {
        holder: "Will Ospreay",
        start: "2026-08-30",
        end: "2026-12-02",
        days: 94,
        event: "All In at Wembley Stadium",
        detail: "Beat Kenny Omega. AEW lists a 94 day reign that ended when Ospreay vacated the title.",
        source: championshipSources.aewWorldHistory,
      },
      {
        holder: "Kenny Omega",
        start: "2026-07-08",
        end: "2026-08-30",
        days: 53,
        event: "Dynamite Beach Break",
        detail: "Beat MJF for a second AEW World Championship reign.",
        source: championshipSources.aewWorldHistory,
      },
      {
        holder: "MJF",
        start: "2026-05-24",
        end: "2026-07-08",
        days: 45,
        event: "Double or Nothing",
        detail: "Beat Darby Allin. AEW lists this as his third reign.",
        source: championshipSources.aewWorldHistory,
      },
    ],
    previousDefenses: [
      {
        holder: "Will Ospreay",
        date: "2026-09-26",
        opponent: "Jon Moxley",
        event: "All Out",
        result: "Ospreay kept the title in the main event.",
        source: source(
          "AEW All Out results, September 26, 2026",
          "https://www.allelitewrestling.com/news/aew-all-out-recap-results",
          "AEW",
          "2026-09-26",
        ),
      },
      {
        holder: "Will Ospreay",
        date: "2026-10-06",
        opponent: "Kazuchika Okada",
        event: "Grand Slam Dynamite",
        result: "Ospreay kept the title in the main event.",
        source: source(
          "AEW Grand Slam Dynamite results",
          "https://www.allelitewrestling.com/news/aew-grand-slam-france-dynamite-results",
          "AEW",
          "2026-10-06",
        ),
      },
      {
        holder: "Will Ospreay",
        date: "2026-10-17",
        opponent: "Clockwork Carnage field",
        event: "WrestleDream",
        result: "Ospreay kept the title after pinning Adam Copeland before time expired.",
        source: source(
          "AEW WrestleDream results, October 17, 2026",
          "https://www.allelitewrestling.com/news/aew-wrestledream-recap-results",
          "AEW",
          "2026-10-17",
        ),
      },
      {
        holder: "Will Ospreay",
        date: "2026-11-14",
        opponent: "Kyle Fletcher",
        event: "Full Gear",
        result: "Ospreay kept the title. MJF attacked him after the match.",
        source: source(
          "AEW Full Gear results, November 14, 2026",
          "https://www.allelitewrestling.com/news/aew-full-gear-results-november-14-2026",
          "AEW",
          "2026-11-14",
        ),
        ringzine: "/articles/2026-11-15-aew-full-gear-2026-ospreay-retains-mjf-returns/",
      },
    ],
    winSource: source(
      "AEW Worlds End results, December 19, 2026",
      "https://www.allelitewrestling.com/news/aew-worlds-end-results-december-19-2026",
      "AEW",
      "2026-12-19",
    ),
  },
  {
    id: "wwe-womens",
    name: "WWE Women's Championship",
    shortName: "WWE Women's Title",
    promotion: "WWE",
    historyUrl: championshipSources.wweWomensHistory.url,
    current: {
      holder: "Tiffany Stratton",
      reignStart: "2026-11-07",
      event: "Crown Jewel",
      how: "Cashed in Money in the Bank on Chelsea Green minutes after Green had won a Crown Jewel match.",
      note: "This is Stratton's second reign. WWE lists her first reign from January 3 to November 1, 2025.",
    },
    defenses: [
      {
        date: "2026-12-12",
        opponent: "Chelsea Green",
        event: "Wrestlepalooza in Perth",
        result: "Stratton kept the title after Blake Monroe pulled Green off the top rope.",
        source: source(
          "Complete Wrestlepalooza Perth results",
          "https://www.wwe.com/shows/wrestlepalooza/2026/full-wrestlemania-perth-results",
          "WWE",
          "2026-12-12",
        ),
      },
    ],
    reigns: [
      {
        holder: "Tiffany Stratton",
        start: "2026-11-07",
        end: null,
        event: "Crown Jewel",
        detail: "Cashed in Money in the Bank on Chelsea Green.",
        source: championshipSources.wweWomensHistory,
      },
      {
        holder: "Chelsea Green",
        start: "2026-08-02",
        end: "2026-11-07",
        days: 96,
        event: "SummerSlam",
        detail: "Won a ladder match for the interim title while Rhea Ripley was injured. WWE later listed Green as champion from August 2.",
        source: championshipSources.wweWomensHistory,
      },
      {
        holder: "Rhea Ripley",
        start: "2026-04-19",
        end: "2026-08-02",
        days: 104,
        event: "WrestleMania 42",
        detail: "WWE lists Ripley as champion from April 19 until August 2.",
        source: championshipSources.wweWomensHistory,
      },
    ],
    previousDefenses: [
      {
        holder: "Chelsea Green",
        date: "2026-09-11",
        opponent: "Nia Jax",
        event: "SmackDown",
        result: "Green kept the title.",
        source: source(
          "SmackDown results, Sept. 11, 2026",
          "https://www.wwe.com/shows/smackdown/2026-09-11/results",
          "WWE",
          "2026-09-11",
        ),
      },
      {
        holder: "Chelsea Green",
        date: "2026-10-23",
        opponent: "Roxanne Perez",
        event: "SmackDown",
        result: "Green kept the title after IYO SKY stopped ringside interference.",
        source: source(
          "SmackDown results, Oct. 23, 2026",
          "https://www.wwe.com/shows/smackdown/2026-10-23/results",
          "WWE",
          "2026-10-23",
        ),
      },
      {
        holder: "Chelsea Green",
        date: "2026-10-30",
        opponent: "Nikki Bella",
        event: "SmackDown",
        result: "Green kept the title with a rollup.",
        source: source(
          "SmackDown results, Oct. 30, 2026",
          "https://www.wwe.com/shows/smackdown/2026-10-30/results",
          "WWE",
          "2026-10-30",
        ),
        ringzine: "/articles/2026-10-31-wwe-smackdown-results-october-30-2026/",
      },
    ],
    winSource: source(
      "Complete Crown Jewel 2026 results",
      "https://www.wwe.com/complete-crown-jewel-2026-results",
      "WWE",
      "2026-11-07",
    ),
    extraSources: [
      source(
        "Complete Sunday SummerSlam results",
        "https://www.wwe.com/shows/summerslam/sunday-2026/results",
        "WWE",
        "2026-08-02",
      ),
    ],
  },
];

export const titleChanges = [
  {
    id: "change-undisputed-2026-09-11",
    beltId: "undisputed-wwe",
    belt: "Undisputed WWE Championship",
    date: "2026-09-11",
    winner: "Sami Zayn",
    previous: "CM Punk",
    event: "SmackDown in Mexico City",
    summary: "Sami Zayn beat CM Punk to start his second reign as Undisputed WWE Champion.",
    source: source(
      "SmackDown results, Sept. 11, 2026",
      "https://www.wwe.com/shows/smackdown/2026-09-11/results",
      "WWE",
      "2026-09-11",
    ),
  },
  {
    id: "change-world-2026-04-19",
    beltId: "world-heavyweight",
    belt: "World Heavyweight Championship",
    date: "2026-04-19",
    winner: "Roman Reigns",
    previous: "CM Punk",
    event: "WrestleMania 42",
    summary: "Roman Reigns beat CM Punk to win the World Heavyweight Championship.",
    source: source(
      "WrestleMania 42 Sunday results",
      "https://www.wwe.com/shows/wrestlemania/wrestlemania-sunday-2026",
      "WWE",
      "2026-04-19",
    ),
  },
  {
    id: "change-aew-2026-08-30",
    beltId: "aew-world",
    belt: "AEW World Championship",
    date: "2026-08-30",
    winner: "Will Ospreay",
    previous: "Kenny Omega",
    event: "All In at Wembley Stadium",
    summary: "Will Ospreay beat Kenny Omega to win the AEW World Championship.",
    source: championshipSources.aewWorldHistory,
  },
  {
    id: "change-aew-2026-12-02",
    beltId: "aew-world",
    belt: "AEW World Championship",
    date: "2026-12-02",
    winner: "Vacant",
    previous: "Will Ospreay",
    event: "Dynamite",
    summary: "Will Ospreay vacated the AEW World Championship after he was not medically cleared.",
    source: source(
      "Will Ospreay Relinquishes AEW World Championship",
      "https://www.allelitewrestling.com/news/breaking-news-will-ospreay-relinquishes-aew-world-championship",
      "AEW",
      "2026-12-02",
    ),
  },
  {
    id: "change-aew-2026-12-19",
    beltId: "aew-world",
    belt: "AEW World Championship",
    date: "2026-12-19",
    winner: "MJF",
    previous: "Vacant",
    event: "Worlds End in Minneapolis",
    summary: "MJF beat Kyle Fletcher in a ladder match to win the vacant AEW World Championship.",
    source: source(
      "AEW Worlds End results, December 19, 2026",
      "https://www.allelitewrestling.com/news/aew-worlds-end-results-december-19-2026",
      "AEW",
      "2026-12-19",
    ),
  },
  {
    id: "change-womens-2026-08-02",
    beltId: "wwe-womens",
    belt: "WWE Women's Championship",
    date: "2026-08-02",
    winner: "Chelsea Green",
    previous: "Rhea Ripley",
    event: "SummerSlam",
    summary: "Chelsea Green won a ladder match for the interim WWE Women's Championship. WWE later listed her reign from August 2.",
    source: source(
      "Complete Sunday SummerSlam results",
      "https://www.wwe.com/shows/summerslam/sunday-2026/results",
      "WWE",
      "2026-08-02",
    ),
  },
  {
    id: "change-womens-2026-11-07",
    beltId: "wwe-womens",
    belt: "WWE Women's Championship",
    date: "2026-11-07",
    winner: "Tiffany Stratton",
    previous: "Chelsea Green",
    event: "Crown Jewel",
    summary: "Tiffany Stratton cashed in Money in the Bank on Chelsea Green to win the WWE Women's Championship.",
    source: source(
      "Complete Crown Jewel 2026 results",
      "https://www.wwe.com/complete-crown-jewel-2026-results",
      "WWE",
      "2026-11-07",
    ),
    ringzine: "/articles/2026-11-07-tiffany-stratton-cash-in-chelsea-green-reigns-crown-jewel/",
  },
];

export function championshipView(asOf = CHAMPIONSHIPS_AS_OF) {
  return championships.map((belt) => ({
    ...belt,
    current: {
      ...belt.current,
      daysHeld: daysHeld(belt.current.reignStart, asOf),
      reignStartLabel: formatDisplayDate(belt.current.reignStart),
    },
  }));
}

export default {
  asOf: CHAMPIONSHIPS_AS_OF,
  belts: championshipView(),
  titleChanges,
  sources: Object.values(championshipSources),
};
