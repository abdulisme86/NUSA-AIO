import heroAbstractImg from '../assets/images/nusa_hero_abstract_1797825829537.jpg';
import aboutVisionImg from '../assets/images/nusa_about_vision_1797825830735.jpg';
import insightFeaturedImg from '../assets/images/nusa_insight_featured_1797825830789.jpg';
import insightAiImg from '../assets/images/nusa_insight_ai_1797825829713.jpg';
import insightSystemsImg from '../assets/images/nusa_insight_systems_1797825830958.jpg';
import insightCloudImg from '../assets/images/nusa_insight_cloud_1797825831544.jpg';

export interface InsightArticle {
  id: string;
  category: string;
  dateLabel: string;
  readTime: string;
  title: string;
  excerpt: string;
  image: string;
  imageAlt: string;
  featured?: boolean;
  body: string[];
}

export interface TechnologyCategory {
  id: string;
  name: string;
  summary: string;
  focusPoints: string[];
}

export const NUSA_BRAND = {
  name: 'NUSA',
  legalEntity: 'PT. PALAPA NUSATECH ASIA',
  domain: 'nusatech.asia',
  canonicalUrl: 'https://nusatech.asia',
  tagline: 'Beyond Technology, Toward Excellence.',
  positioning: 'Technology & Innovation Company',
  copyright: '© 2026 NUSA | PT. PALAPA NUSATECH ASIA. All Rights Reserved.',
  logoMark: '/assets/nusa-logo-only.png',
  logoMarkWhite: '/assets/nusa-logo-light.png',
  logoOnly: '/assets/nusa-logo-only.png',
  logoLight: '/assets/nusa-logo-light.png',
  assets: {
    heroAbstract: heroAbstractImg,
    aboutVision: aboutVisionImg,
    insightFeatured: insightFeaturedImg,
    insightAi: insightAiImg,
    insightSystems: insightSystemsImg,
    insightCloud: insightCloudImg,
  },
  // Configurable contact details (replace with verified corporate channels prior to launch)
  contactConfig: {
    emailLabel: 'hello@nusatech.asia',
    emailConfigured: false,
    locationLabel: 'Indonesia',
    notice:
      'Contact details above are configurable placeholders pending formal corporate rollout. Messages submitted through this form are validated and recorded directly.',
  },
  socialLinks: [
    { label: 'LinkedIn', href: '#contact', placeholder: true },
    { label: 'X / Twitter', href: '#contact', placeholder: true },
    { label: 'Instagram', href: '#contact', placeholder: true },
    { label: 'YouTube', href: '#contact', placeholder: true },
  ],
} as const;

export const NUSA_NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About Us', href: '#about' },
  { label: 'What We Do', href: '#what-we-do' },
  { label: 'Products', href: '#products' },
  { label: 'Technology', href: '#technology' },
  { label: 'Insights', href: '#insights' },
  { label: 'Contact Us', href: '#contact' },
] as const;

export const ABOUT_PRINCIPLES = [
  {
    title: 'Purpose-Driven Innovation',
    description:
      'Every product and system begins with a clear human or business need—delivering clarity and practical value over novelty.',
  },
  {
    title: 'Intelligent Development',
    description:
      'Combining disciplined software engineering with applied intelligence so systems adapt cleanly as requirements evolve.',
  },
  {
    title: 'Sustainable Progress',
    description:
      'Building durable digital foundations designed to remain reliable, maintainable, and scalable over the long term.',
  },
] as const;

export const CAPABILITIES = [
  {
    id: 'digital-products',
    title: 'DIGITAL PRODUCTS',
    heading: 'Digital Products',
    description:
      'Software applications, digital platforms, and scalable technology products.',
  },
  {
    id: 'ai-intelligence',
    title: 'AI & INTELLIGENCE',
    heading: 'AI & Intelligence',
    description:
      'Artificial intelligence, intelligent automation, and data-driven capabilities.',
  },
  {
    id: 'business-solutions',
    title: 'BUSINESS SOLUTIONS',
    heading: 'Business Solutions',
    description:
      'Integrated systems that improve business processes, productivity, and organizational performance.',
  },
  {
    id: 'technology-integration',
    title: 'TECHNOLOGY INTEGRATION',
    heading: 'Technology Integration',
    description:
      'Connecting applications, systems, infrastructure, and digital environments.',
  },
] as const;

export const FLAGSHIP_PRODUCT = {
  label: 'Flagship Product',
  name: 'NUSA BUSINESS OS',
  tagline: 'One System. Complete Business Management.',
  description:
    'An integrated business operating system designed to connect people, processes, workflows, information, and business intelligence within one modular ecosystem.',
  modules: [
    {
      id: 'overview',
      name: 'Executive Overview',
      headline: 'Unified operational view across departments and priorities.',
      items: [
        { title: 'Quarterly Planning Review', area: 'Strategy', state: 'In Progress' },
        { title: 'Vendor Onboarding Packet', area: 'Operations', state: 'Pending Review' },
        { title: 'Regional Partner Rollout', area: 'Expansion', state: 'Scheduled' },
      ],
      metrics: [
        { label: 'Active Modules', value: '6' },
        { label: 'Connected Teams', value: '14' },
        { label: 'Open Actions', value: '28' },
      ],
    },
    {
      id: 'people',
      name: 'People & Roles',
      headline: 'Clear team ownership and role-based access controls.',
      items: [
        { title: 'Leadership & Governance', area: 'Approvals', state: 'Configured' },
        { title: 'Operations & Delivery', area: 'Execution', state: 'Active' },
        { title: 'External Partner Access', area: 'Scoped View', state: 'Controlled' },
      ],
      metrics: [
        { label: 'Role Policies', value: '8' },
        { label: 'Departments', value: '5' },
        { label: 'Active Users', value: '42' },
      ],
    },
    {
      id: 'workflows',
      name: 'Process & Workflows',
      headline: 'Standardized routing from request to sign-off with clear accountability.',
      items: [
        { title: 'Procurement Authorization', area: 'Finance', state: '2 Steps Left' },
        { title: 'Policy Revision Approval', area: 'Company', state: 'Approved' },
        { title: 'Project Milestone Sign-off', area: 'Delivery', state: 'In Review' },
      ],
      metrics: [
        { label: 'Active Flows', value: '11' },
        { label: 'On Schedule', value: '9' },
        { label: 'Awaiting Sign-off', value: '2' },
      ],
    },
    {
      id: 'information',
      name: 'Documents & Knowledge',
      headline: 'Structured repository linking policies, SOPs, and project records.',
      items: [
        { title: 'Standard Operating Handbook', area: 'Operations', state: 'Updated' },
        { title: 'Security & Access Guidelines', area: 'Governance', state: 'Approved' },
        { title: 'Integration Specification', area: 'Technology', state: 'Draft' },
      ],
      metrics: [
        { label: 'Indexed Files', value: '126' },
        { label: 'Categories', value: '9' },
        { label: 'Shared Policies', value: '18' },
      ],
    },
    {
      id: 'intelligence',
      name: 'Business Intelligence',
      headline: 'Actionable summaries built from connected company data.',
      items: [
        { title: 'Weekly Operations Digest', area: 'Summary', state: 'Ready' },
        { title: 'Department Load Overview', area: 'Analytics', state: 'Updated' },
        { title: 'Delivery Bottleneck Scan', area: 'Insights', state: 'Reviewed' },
      ],
      metrics: [
        { label: 'Report Views', value: '7' },
        { label: 'Data Sources', value: '4' },
        { label: 'Digest Cadence', value: 'Weekly' },
      ],
    },
  ],
} as const;

export const TECHNOLOGY_CATEGORIES: TechnologyCategory[] = [
  {
    id: 'ai',
    name: 'Artificial Intelligence',
    summary:
      'Applied language models, contextual synthesis, and governed reasoning built to assist real human decision-making.',
    focusPoints: [
      'Context-aware knowledge retrieval',
      'Human-in-the-loop review gates',
      'Role-scoped organizational access',
    ],
  },
  {
    id: 'automation',
    name: 'Intelligent Automation',
    summary:
      'Reducing repetitive manual coordination across document handling, approvals, notifications, and reporting.',
    focusPoints: [
      'Structured multi-step routing',
      'Automated briefing preparation',
      'Exception escalation rules',
    ],
  },
  {
    id: 'cloud',
    name: 'Cloud Technology',
    summary:
      'Scalable, resilient cloud architecture designed for secure multi-user collaboration and smooth regional expansion.',
    focusPoints: [
      'Container-ready deployment',
      'High-availability infrastructure',
      'Encrypted transport and storage',
    ],
  },
  {
    id: 'data',
    name: 'Data Intelligence',
    summary:
      'Turning fragmented records into clear, structured visibility for teams and executive leadership.',
    focusPoints: [
      'Unified operational data model',
      'Transparent executive summaries',
      'Traceable source attribution',
    ],
  },
  {
    id: 'engineering',
    name: 'Software Engineering',
    summary:
      'Modern web platforms crafted with clean architecture, maintainable codebases, and fast responsive interfaces.',
    focusPoints: [
      'Modular TypeScript architecture',
      'Accessibility and mobile precision',
      'Performance-first engineering',
    ],
  },
  {
    id: 'integration',
    name: 'System Integration',
    summary:
      'Connecting applications, internal tools, and external business services into one dependable digital ecosystem.',
    focusPoints: [
      'REST API & webhook gateways',
      'Structured data synchronization',
      'Interoperable service boundaries',
    ],
  },
];

export const MARKET_SEGMENTS = [
  {
    id: 'individuals',
    title: 'Individuals',
    description:
      'Intuitive digital tools helping individuals stay organized, informed, and connected in everyday work.',
  },
  {
    id: 'professionals',
    title: 'Professionals',
    description:
      'Focused applications and intelligent support for consultants, specialists, and knowledge workers.',
  },
  {
    id: 'startups',
    title: 'Startups',
    description:
      'Modular foundations that let young teams move quickly without outgrowing their systems.',
  },
  {
    id: 'smbs',
    title: 'Small & Medium Businesses',
    description:
      'Connected operational platforms bringing clarity to growing teams, documents, and daily execution.',
  },
  {
    id: 'enterprises',
    title: 'Enterprises',
    description:
      'Governed, integration-ready ecosystems built for multi-department coordination and data isolation.',
  },
  {
    id: 'organizations',
    title: 'Organizations',
    description:
      'Reliable technology environments supporting institutions, associations, and collaborative networks.',
  },
] as const;

// Illustrative editorial preview entries (clearly marked as preview/placeholder topics)
export const INSIGHT_ARTICLES: InsightArticle[] = [
  {
    id: 'connected-operating-systems',
    category: 'Editorial Preview · Business Systems',
    dateLabel: 'Placeholder Date · 2026',
    readTime: '5 min read',
    title: 'Why Growing Companies Are Moving Toward Unified Operating Systems',
    excerpt:
      'Managing critical operations across dozens of isolated tools creates friction. A connected modular architecture keeps teams, records, and decisions aligned.',
    image: NUSA_BRAND.assets.insightFeatured,
    imageAlt: 'Modern architectural glass atrium representing connected digital organizations',
    featured: true,
    body: [
      'As organizations expand, tools often accumulate organically—one application for messaging, another for documents, separate spreadsheets for approvals, and disconnected dashboards for leadership. Over time, coordination costs rise faster than team capacity.',
      'A unified business operating system solves this by anchoring people, processes, records, and reporting on a shared data foundation. Instead of manually copying updates between platforms, teams work inside one consistent environment tailored to each role.',
      'Note: This article entry is an illustrative editorial placeholder demonstrating the layout and reading experience of the NUSA Insights section prior to formal publication.',
    ],
  },
  {
    id: 'responsible-applied-ai',
    category: 'Editorial Preview · AI & Intelligence',
    dateLabel: 'Placeholder Date · 2026',
    readTime: '4 min read',
    title: 'Designing Practical AI Systems With Clear Human Accountability',
    excerpt:
      'How structured permissions, grounded company knowledge, and human sign-off checkpoints turn AI from an experiment into dependable daily support.',
    image: NUSA_BRAND.assets.insightAi,
    imageAlt: 'Precision optical glass prisms refracting cool blue light on a soft neutral surface',
    body: [
      'Meaningful enterprise AI does not replace human judgment; it prepares clearer context so people can decide faster and with stronger evidence.',
      'By pairing source-grounded retrieval with least-privilege permissions and explicit human approval gates, organizations gain speed without sacrificing governance.',
      'Note: This article entry is an illustrative editorial placeholder demonstrating the layout and reading experience of the NUSA Insights section prior to formal publication.',
    ],
  },
  {
    id: 'modular-software-design',
    category: 'Editorial Preview · Engineering',
    dateLabel: 'Placeholder Date · 2026',
    readTime: '4 min read',
    title: 'Modular Architecture: Starting Lean Without Limiting Future Scale',
    excerpt:
      'Choosing clean service boundaries allows teams to adopt essential capabilities first and activate deeper integration as operations mature.',
    image: NUSA_BRAND.assets.insightSystems,
    imageAlt: 'Precision anodized navy and brushed aluminum modular blocks representing integrated software systems',
    body: [
      'Large software rollouts stall when organizations are forced to configure every module on day one. Modular architecture lets companies begin with core needs and grow methodically.',
      'With consistent interfaces across operations, documents, analytics, and integrations, expansion feels like extending a coherent structure rather than starting over.',
      'Note: This article entry is an illustrative editorial placeholder demonstrating the layout and reading experience of the NUSA Insights section prior to formal publication.',
    ],
  },
  {
    id: 'cloud-connectivity-asia',
    category: 'Editorial Preview · Cloud & Scale',
    dateLabel: 'Placeholder Date · 2026',
    readTime: '3 min read',
    title: 'Building Connected Digital Foundations Ready for Regional Growth',
    excerpt:
      'Key architectural habits—API-first integration, resilient cloud deployment, and clean data governance—that support cross-market collaboration.',
    image: NUSA_BRAND.assets.insightCloud,
    imageAlt: 'Parallel translucent blue glass louvers extending toward a serene horizon',
    body: [
      'Organizations operating across cities or countries need digital systems that stay fast, secure, and coherent regardless of where teams connect.',
      'Designing API-first integration layers and encrypted cloud infrastructure early removes technical bottlenecks when entering new partnerships or markets.',
      'Note: This article entry is an illustrative editorial placeholder demonstrating the layout and reading experience of the NUSA Insights section prior to formal publication.',
    ],
  },
];
