export type EntryKind = 'project' | 'work';

export interface Entry {
  id: string;
  kind: EntryKind;
  title: string;
  line: string;
  tag: string;
  href: string | null;
  keywords: readonly string[];
  /** Shown in the search panel before anything is typed. */
  highlight?: boolean;
}

export const workEntries = [
  {
    id: 'agentic',
    kind: 'work',
    title: 'Agentic tooling rollout',
    line: '57 engineers trained, maintenance time down about 50%',
    tag: 'AI tooling',
    href: '#agentic',
    keywords: ['ai', 'agents', 'agentic', 'training', 'tooling', 'equifax', 'jira'],
    highlight: true,
  },
  {
    id: 'security',
    kind: 'work',
    title: 'Security hardening',
    line: '27% fewer vulnerability and tech-debt findings',
    tag: 'Java',
    href: '#security',
    keywords: ['java', 'security', 'vulnerability', 'container', 'docker', 'spring', 'equifax'],
  },
  {
    id: 'sequence',
    kind: 'work',
    title: 'Audit-log sequence bug',
    line: 'Duplicate IDs traced to a migration, fixed before user testing',
    tag: 'PostgreSQL',
    href: '#sequence',
    keywords: ['postgres', 'postgresql', 'sql', 'database', 'migration', 'bug', 'debugging', 'equifax'],
  },
  {
    id: 'delivery',
    kind: 'work',
    title: 'Services and front ends',
    line: 'Validation microservice, bilingual onboarding, Consumer Portal cleanup (3.5 MB to 1.4 MB)',
    tag: 'Spring Boot · Angular',
    href: '#delivery',
    keywords: ['java', 'spring', 'boot', 'microservice', 'validation', 'angular', 'typescript', 'forms', 'i18n', 'spanish', 'upgrade', 'accessibility', 'frontend', 'credit', 'equifax'],
  },
] as const satisfies readonly Entry[];

export type EntryId = (typeof workEntries)[number]['id'];

export interface Stat {
  value: string;
  caption: string;
}

export const stats: readonly Stat[] = [
  { value: '1.1 ms', caption: 'p99 keystroke latency in LuxCore on 100,000 documents (down from 2.0 ms).' },
  { value: '13.7×', caption: 'faster indexing in Recall (1,286 to 17,614 files/s on warm Windows cache).' },
  { value: '1.4 MB', caption: 'Equifax Consumer Portal bundle size (down from 3.5 MB; Lighthouse 57 to 90+).' },
];

export const stack = ['Java', 'Spring Boot', 'Angular', 'TypeScript', 'C++20', 'Rust', 'PostgreSQL', 'Cloudflare Workers'] as const;

export interface Role {
  entryId: EntryId;
  headline: string;
  body: string;
}

export interface Employment {
  period: string;
  company: string;
  summary: string;
  roles: readonly Role[];
}

export const employment: Employment = {
  period: 'Jul 2024 to present',
  company: 'Equifax',
  summary: 'SDE-II since August 2026. I work on five Spring Boot and Angular systems in a team of eight.',
  roles: [
    {
      entryId: 'agentic',
      headline: '57 engineers',
      body: 'Co-led the rollout of agentic AI dev tooling and trained 57 engineers; Jira data showed maintenance tasks taking about 50% less time.',
    },
    {
      entryId: 'security',
      headline: '27% fewer findings',
      body: 'Patched dependencies, updated async code, and moved a communications service to a hardened Java container image, cutting vulnerability and tech-debt findings by 27%.',
    },
    {
      entryId: 'sequence',
      headline: 'Fixed before UAT',
      body: 'After a Spring Boot upgrade introduced duplicate-ID errors, traced them to a database migration that reset the audit-log sequence and fixed it before UAT.',
    },
    {
      entryId: 'delivery',
      headline: 'Services and front ends',
      body: 'Built an identifier-validation microservice replacing duplicated logic and an English/Spanish Angular onboarding flow. Led Consumer Portal cleanup (replaced abandoned libraries, moved state to Angular Signals), cutting the bundle from 3.5 MB to 1.4 MB and raising Lighthouse from 57 to 90+.',
    },
  ],
};

export interface NavLink {
  label: string;
  href: string;
}

export const navLinks: readonly NavLink[] = [
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'GitHub', href: 'https://github.com/Flame338' },
];

export const projectPageLinks: readonly NavLink[] = [
  { label: 'Experience', href: '#experience' },
  { label: 'All projects', href: '#projects' },
];

export const navCta: NavLink = { label: 'Get in touch', href: '#contact' };

export interface ContactLink {
  label: string;
  value: string;
  href: string;
}

export const contactLinks: readonly ContactLink[] = [
  { label: 'Email', value: 'stevethomas499@gmail.com', href: 'mailto:stevethomas499@gmail.com' },
  { label: 'GitHub', value: 'Flame338', href: 'https://github.com/Flame338' },
  { label: 'LinkedIn', value: 'stevethomas499', href: 'https://linkedin.com/in/stevethomas499' },
];

export const profile = {
  name: 'Steve Thomas',
  brand: 'steve thomas',
  eyebrow: 'SDE-II · Equifax · Thiruvananthapuram',
  headline: 'Backend services, search engines, and fast web UIs.',
  intro:
    "I build Spring Boot services, Angular front ends, and low-latency search tools in C++ and Rust. The search box below runs my C++ search library (LuxCore) compiled to WebAssembly, with typo tolerance and live timing against LuxCore's own source.",
  description:
    'Steve Thomas is an SDE-II at Equifax who builds Spring Boot services and Angular front ends, and wrote a C++ search library.',
  education: 'B.Tech Computer Science, Mar Baselios College of Engineering and Technology, 2024',
  location: 'Thiruvananthapuram, India',
  email: 'stevethomas499@gmail.com',
  sameAs: ['https://github.com/Flame338', 'https://linkedin.com/in/stevethomas499'],
} as const;
