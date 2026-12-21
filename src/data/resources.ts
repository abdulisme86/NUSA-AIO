export type ResourceCategory =
  | 'Connected Business'
  | 'Business Operations'
  | 'AI & Governance'
  | 'Data & Integrations'
  | 'Asia Expansion';

export interface ResourceEntry {
  slug: string;
  title: string;
  category: ResourceCategory;
  contentLabel: string;
  dateLabel: string;
  readTime: string;
  summary: string;
  sections: { heading: string; body: string }[];
}

export const RESOURCE_CATEGORIES: ResourceCategory[] = [
  'Connected Business',
  'Business Operations',
  'AI & Governance',
  'Data & Integrations',
  'Asia Expansion',
];

export const RESOURCES_CATALOG: ResourceEntry[] = [
  {
    slug: 'building-one-unified-digital-ecosystem',
    title: 'Why One Unified Digital Ecosystem Beats Fragmented Point Software',
    category: 'Connected Business',
    contentLabel: 'Editorial Insight',
    dateLabel: 'NUSA Perspectives',
    readTime: '5 min read',
    summary:
      'How uniting company operations, projects, teams, documents, and analytics in one connected platform eliminates friction without overwhelming users.',
    sections: [
      {
        heading: 'The Hidden Cost of Disconnected Applications',
        body: 'Many growing companies invest in separate tools for project tracking, file storage, approvals, and reporting—only to discover that teams spend hours re-entering updates between them. Momentum slows down at the handovers.',
      },
      {
        heading: 'Simple Outside, Capable Inside',
        body: 'A modern digital ecosystem hides architectural complexity behind clean, activity-based navigation so every employee, manager, and partner works from one consistent system.',
      },
    ],
  },
  {
    slug: 'human-ai-governance-principles',
    title: 'Governing AI Assistants With Clear Permissions and Human Oversight',
    category: 'AI & Governance',
    contentLabel: 'Governance Brief',
    dateLabel: 'Palapa Intelligence',
    readTime: '6 min read',
    summary:
      'Practical rules for deploying AI assistants inside real companies: least-privilege data access, source citations, audit trails, and mandatory human sign-off.',
    sections: [
      {
        heading: 'Never Grant Unrestricted Access',
        body: 'AI assistants must respect the same organization and role boundaries as human team members. Scoping retrieval strictly to authorized documents protects confidential business records.',
      },
      {
        heading: 'Accountability Stays With People',
        body: 'Drafting summaries, analyzing trends, and preparing research accelerate teams—while final approvals, contracts, and external commitments always require human authorization.',
      },
    ],
  },
  {
    slug: 'streamlining-business-approvals-and-documents',
    title: 'Connecting Company Documents Directly to Daily Approvals and Projects',
    category: 'Business Operations',
    contentLabel: 'Operational Guide',
    dateLabel: 'Operations Practice',
    readTime: '4 min read',
    summary:
      'Moving policies, SOPs, and operational reviews out of scattered folders and chat threads into one structured, auditable repository.',
    sections: [
      {
        heading: 'Clear Ownership From Draft to Approved',
        body: 'Linking every request and project milestone directly to its supporting document removes guesswork over which version is current and who holds responsibility.',
      },
      {
        heading: 'Searchable Knowledge for Teams and AI',
        body: 'Well-organized corporate documents simultaneously empower faster human onboarding and more accurate, grounded AI assistant responses.',
      },
    ],
  },
  {
    slug: 'api-first-integration-without-disruption',
    title: 'Incremental Digital Integration: Bridging Existing ERP and Accounting Cores',
    category: 'Data & Integrations',
    contentLabel: 'Architecture Note',
    dateLabel: 'Palapa Technology',
    readTime: '5 min read',
    summary:
      'Why connecting existing systems via REST APIs and webhooks delivers faster business value than risky rip-and-replace overhauls.',
    sections: [
      {
        heading: 'Respect Reliable Core Systems',
        body: 'Organizations rarely need to replace working financial ledgers overnight. Bridging them cleanly through API connectors modernizes everyday operations with lower risk.',
      },
      {
        heading: 'Foundation for Executive Analytics',
        body: 'Consistent schemas across connected systems make leadership reporting reliable and ready for regional multi-organization growth.',
      },
    ],
  },
  {
    slug: 'scaling-indonesian-tech-across-asia',
    title: 'Born in Indonesia, Built for Asia: Designing for Regional Expansion',
    category: 'Asia Expansion',
    contentLabel: 'Strategy Brief',
    dateLabel: 'NUSA Vision',
    readTime: '5 min read',
    summary:
      'How bilingual UX, multi-organization data isolation, and security-by-design prepare Indonesian technology platforms for Southeast Asian and regional markets.',
    sections: [
      {
        heading: 'From Local Operational Realities to Regional Scale',
        body: 'Indonesian enterprises manage diverse teams, distributed operations, and fast-growing supply chains. Solutions engineered for that resilience translate naturally across Asia.',
      },
      {
        heading: 'Partnerships and Trust First',
        body: 'Cross-border adoption depends on clear legal governance, transparent capabilities, and dependable technical integration standards.',
      },
    ],
  },
];
