/** Everything on the site that is not a post. Edit this file to change it. */
export const site = {
  url: 'https://drunktrader.dev',
  name: 'Neeraj Kumar',
  description: 'Software engineer in New Delhi. Python, TypeScript, C++ and Rust. AI tools, backend systems and open source.',
  email: 'reachoutneerajkumar@gmail.com',
  resume: '/files/resume.pdf',
  twitter: '@whyyneeeraj',
  socials: {
    GitHub: 'https://github.com/DrunkTrader',
    X: 'https://x.com/whyyneeeraj',
    LinkedIn: 'https://www.linkedin.com/in/drunktrader/',
  },
};

/** What `npm run sync` collects from GitHub. */
export const github = {
  user: 'DrunkTrader',
  /** Pull requests to these accounts are never listed. */
  excludeOwners: ['DrunkTrader', 'ShogunLabs'],
  /** Single repositories to leave out, as 'owner/name'. */
  excludeRepos: [] as string[],
};

/** Repositories on /projects, in order. An empty string uses the description from GitHub. */
export const projects: Record<string, string> = {
  FixEngine: '',
  'discord-vault': '',
  polycrab: '',
  pudding: 'Hold a key, speak, and clean text lands at your cursor in any Windows app.',
  rigged_audio: '',
  lazy_clipper: '',
  courage: '',
  'fast-ignore-rs': 'The fast-ignore npm package, rewritten in Rust with NAPI-RS.',
  'google-style-skills': "Four Agent Skills that teach coding agents Google's style guides for C++, Rust, Python and TypeScript.",
  opentoonz_mcp: 'An MCP server that lets an agent inspect and render OpenToonz animation scenes, without giving it a shell.',
  'memory-chat-agent': 'A web search agent that cites its sources and remembers what you asked and when. It passes all 11 of its end-to-end evals.',
  clipIt: '',
  redisCLI: 'A Redis client in C++17 with a REPL, one-shot commands and Pub/Sub.',
  zyn: '',
  'yt-focustube': 'A Firefox extension that removes distractions from YouTube.',
  'aStar-algorithm': 'Draw walls on a grid and watch A* find the shortest path around them.',
  'tradingview-data-fetcher': '',
  'options-pricing-model': 'Option pricing with Monte Carlo simulation.',
  'black-scholes-model': 'The Black-Scholes option pricing model in Python.',
  blockchain: '',
};

/** Projects listed again under AI agents on the home page. */
export const agents = ['google-style-skills', 'opentoonz_mcp', 'memory-chat-agent'];

export const experience = [
  {
    name: 'ShogunLabs',
    role: 'Maintainer of Augur',
    dates: 'Sep 2026 to now',
    points: [
      'Augur collects Indian IPO data into PostgreSQL and serves it through a FastAPI API and a React market board.',
      'Made the pipeline more reliable with retries, asynchronous data loading, health checks and PostgreSQL exports.',
    ],
  },
  {
    name: 'Open source',
    role: 'Contributor',
    dates: '2025 to now',
    points: [
      "Fix bugs in other people's C++, Rust and TypeScript projects, such as namespace handling in ros2_control and wrong image IDs in OpenLoco.",
      'Repaired search tests and the Repology download in pkg.bot, and table recovery after a failed commit in blobasaur.',
    ],
  },
  {
    name: 'Outlier AI',
    role: 'AI code reviewer and data annotator, remote',
    dates: 'Mar to Apr 2026',
    points: [
      'Reviewed AI-generated code for correctness, logic and edge cases.',
      'Ranked model outputs and pointed out logical errors, slow implementations and inconsistencies.',
      'Wrote detailed feedback and corrected solutions.',
    ],
  },
  {
    name: 'Guru Gobind Singh Indraprastha University',
    role: 'Bachelor of Technology, Automation and Robotics',
    dates: '2022 to 2026',
    points: ['Solved over 300 LeetCode problems in C++, with a top rating of 1614.', 'Took third place with the college volleyball team.'],
  },
];
