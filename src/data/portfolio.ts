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
    line: 'A validation microservice, a bilingual onboarding flow, an upgrade to Angular 20',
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
  { value: '1.1 ms', caption: 'or less for 99% of keystrokes in LuxCore on 100,000 documents. It was 2.0 ms.' },
  { value: '13.7×', caption: 'faster indexing in Recall, from 1,286 to 17,614 files a second, on a drive whose files Windows had already cached.' },
  { value: '1.4 MB', caption: "for Equifax's Consumer Portal after I led its cleanup, down from 3.5 MB. Its Lighthouse score went from 57 to 90+." },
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
      body: 'I co-led the rollout of agentic AI developer tooling and trained 57 engineers on it. Jira data showed maintenance tasks taking about half as long afterwards.',
    },
    {
      entryId: 'security',
      headline: '27% fewer findings',
      body: 'On a communications service, I patched dependencies, updated the async code and moved it to a hardened Java container image. Vulnerability and tech-debt findings dropped 27%.',
    },
    {
      entryId: 'sequence',
      headline: 'Fixed before UAT',
      body: 'After a Spring Boot upgrade, duplicate-ID errors appeared. I traced them to a database migration that had reset the audit-log sequence, and the fix went in before user acceptance testing (UAT).',
    },
    {
      entryId: 'delivery',
      headline: 'Services and front ends',
      body: 'I built an identifier-validation microservice to replace logic copied across services, and a consumer onboarding flow in Angular, in English and Spanish. I also led the Consumer Portal\'s tech-debt cleanup: replacing abandoned libraries and moving its state to Angular Signals cut its bundle from 3.5 MB to 1.4 MB and raised its Lighthouse score from 57 to 90+.',
    },
  ],
};

export interface NavLink {
  label: string;
  href: string;
}

export const navLinks: readonly NavLink[] = [
  { label: 'Projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
  { label: 'GitHub', href: 'https://github.com/Flame338' },
];

export const projectPageLinks: readonly NavLink[] = [
  { label: 'All projects', href: '#projects' },
  { label: 'Experience', href: '#experience' },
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
  headline: 'Software that answers before you finish typing.',
  intro:
    "At Equifax I build Spring Boot services and Angular front ends for identity and credit workflows. Outside work I wrote LuxCore, a search library in C++, and I'm building Recall in Rust, a terminal code search tool that uses it. The search box on this page runs LuxCore, compiled to WebAssembly, so try a typo. It also searches LuxCore's own source and shows how long that took.",
  description:
    'Steve Thomas is an SDE-II at Equifax who builds Spring Boot services and Angular front ends, and wrote a C++ search library.',
  education: 'B.Tech Computer Science, Mar Baselios College of Engineering and Technology, 2024',
  location: 'Thiruvananthapuram, India',
  email: 'stevethomas499@gmail.com',
  sameAs: ['https://github.com/Flame338', 'https://linkedin.com/in/stevethomas499'],
} as const;
