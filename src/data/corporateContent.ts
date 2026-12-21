import { SITE_CONFIG } from './siteConfig';

export interface BusinessPillar {
  id: string;
  code: string;
  title: string;
  description: string;
  image: string;
  imageAlt: string;
  services: string[];
  solutionSlug: string;
}

export const CORPORATE_IDENTITY = {
  companyName: 'PALAPA',
  category: 'INNOVATION & TECHNOLOGY',
  tagline: 'UNITY & CONNECTIVITY',
  taglineTitle: 'Unity & Connectivity',
  coreStatement: 'Connecting Ideas, Technology, and Business Opportunities.',
  vision:
    'To become a trusted innovation and technology company creating meaningful impact through connected intelligence, continuous innovation, and sustainable solutions.',
  missions: [
    {
      code: '01',
      text: 'Transform ideas into innovative products and practical solutions.',
    },
    {
      code: '02',
      text: 'Connect technology, knowledge, and business capabilities.',
    },
    {
      code: '03',
      text: 'Empower businesses and industries through intelligent systems.',
    },
    {
      code: '04',
      text: 'Build meaningful partnerships and sustainable innovation.',
    },
  ],
  coreValues: [
    {
      title: 'Innovation',
      detail: 'Turning practical ideas into structured products, platforms, and operational capabilities.',
    },
    {
      title: 'Integrity',
      detail: 'Communicating honestly about maturity, capabilities, and commitments with every partner.',
    },
    {
      title: 'Collaboration',
      detail: 'Uniting people, internal teams, technology providers, and clients in shared execution.',
    },
    {
      title: 'Excellence',
      detail: 'Applying disciplined engineering, clean design, and measurable quality across every system.',
    },
    {
      title: 'Adaptability',
      detail: 'Designing modular systems ready to evolve alongside changing operational and market realities.',
    },
    {
      title: 'Sustainability',
      detail: 'Creating durable digital and operational value built for long-term organizational growth.',
    },
  ],
  personality: [
    'Innovative',
    'Professional',
    'Intelligent',
    'Adaptive',
    'Reliable',
    'Collaborative',
    'Future-oriented',
  ],
};

export const BUSINESS_PILLARS: BusinessPillar[] = [
  {
    id: 'business-operations',
    code: '01',
    title: 'Business Operations',
    description:
      'Helping organizations streamline business processes, improve operational efficiency, and manage business activities through integrated systems.',
    image: SITE_CONFIG.assets.pillarOperations,
    imageAlt: 'PALAPA Business Operations analytics and workflow coordination workspace',
    services: [
      'Business Process Management',
      'Document Management Systems',
      'Workflow Automation',
      'Procurement Administration',
      'Operational Management Systems',
      'Business Performance Monitoring',
    ],
    solutionSlug: 'business-operations-solutions',
  },
  {
    id: 'logistics-supply-chain',
    code: '02',
    title: 'Logistics & Supply Chain',
    description:
      'Connecting procurement, inventory, warehousing, distribution, and supply chain activities through smarter operational solutions.',
    image: SITE_CONFIG.assets.pillarLogistics,
    imageAlt: 'Modern organized logistics warehouse and distribution hub',
    services: [
      'Supply Chain Management',
      'Inventory Management',
      'Warehouse Management Systems',
      'Logistics Coordination',
      'Distribution Management',
      'Supply Chain Visibility',
    ],
    solutionSlug: 'logistics-supply-chain-solutions',
  },
  {
    id: 'digital-systems-technology',
    code: '03',
    title: 'Digital Systems & Technology',
    description:
      'Developing digital platforms and intelligent systems that connect information, people, and business processes.',
    image: SITE_CONFIG.assets.pillarDigital,
    imageAlt: 'Connected enterprise software platforms and digital technology systems',
    services: [
      'Enterprise Digital Platforms',
      'Business Applications',
      'ERP Integration',
      'Data Management',
      'Artificial Intelligence Solutions',
      'Business Intelligence & Analytics',
    ],
    solutionSlug: 'digital-transformation-solutions',
  },
  {
    id: 'industrial-business-solutions',
    code: '04',
    title: 'Industrial & Business Solutions',
    description:
      'Supporting industrial and commercial organizations with integrated technology, engineering, sourcing, and operational solutions.',
    image: SITE_CONFIG.assets.pillarIndustrial,
    imageAlt: 'Modern industrial facility and coordinated engineering operations',
    services: [
      'Industrial Technology Solutions',
      'Technical Procurement',
      'Engineering Coordination',
      'Industrial Sourcing',
      'Project Support',
      'Operational Improvement',
    ],
    solutionSlug: 'industrial-technology-solutions',
  },
];

export const APPROACH_STEPS = [
  {
    step: '01',
    title: 'Understand',
    detail: 'Identify business challenges and opportunities.',
  },
  {
    step: '02',
    title: 'Connect',
    detail: 'Integrate people, knowledge, processes, and technology.',
  },
  {
    step: '03',
    title: 'Innovate',
    detail: 'Develop practical and intelligent solutions.',
  },
  {
    step: '04',
    title: 'Implement',
    detail: 'Transform ideas into operational systems.',
  },
  {
    step: '05',
    title: 'Improve',
    detail: 'Continuously optimize performance and value.',
  },
] as const;
