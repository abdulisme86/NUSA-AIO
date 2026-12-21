import { SITE_CONFIG } from './siteConfig';

export interface SolutionEntry {
  slug: string;
  title: string;
  titleId: string;
  shortSummary: string;
  shortSummaryId: string;
  challenge: string;
  keyCapabilities: string[];
  businessBenefits: string[];
  softwareCapability: string;
  processConnection: string;
  expectedValue: string;
  image: string;
  imageAlt: string;
  relatedProductSlugs: string[];
  deliverySteps: { phase: string; action: string }[];
}

export const SOLUTIONS_CATALOG: SolutionEntry[] = [
  {
    slug: 'business-operations-solutions',
    title: 'Business Operations Solutions',
    titleId: 'Solusi Operasional Bisnis',
    shortSummary:
      'Streamline daily business processes, document reviews, procurement administration, and performance visibility across teams.',
    shortSummaryId:
      'Sederhanakan proses bisnis harian, tinjauan dokumen, administrasi pengadaan, dan visibilitas kinerja lintas tim.',
    challenge:
      'Growing organizations frequently handle operational approvals, vendor administration, and corporate SOPs across disconnected spreadsheets and email threads.',
    keyCapabilities: [
      'Business Process Management & Approval Routing',
      'Centralized Document Management Systems',
      'Process Automation & Procurement Administration',
      'Operational Execution & Performance Monitoring',
    ],
    businessBenefits: [
      'Clear accountability across operational handovers',
      'Reduced manual follow-ups and duplicate data entry',
      'Consistent visibility into team priorities and bottlenecks',
    ],
    softwareCapability:
      'Structured operational queues, traceable approval checkpoints, and unified administrative tools built for daily business execution.',
    processConnection:
      'Connects frontline operational requests directly with procurement review, management authorization, and documented compliance.',
    expectedValue:
      'Faster internal coordination, fewer process delays, and an organized foundation for scalable operations.',
    image: SITE_CONFIG.assets.pillarOperations,
    imageAlt: 'NUSA business operations planning and team coordination',
    relatedProductSlugs: ['nusa-operations-suite', 'nusa-documents-approvals'],
    deliverySteps: [
      { phase: '01. Understand', action: 'Map existing business processes, approval bottlenecks, and documentation gaps.' },
      { phase: '02. Connect', action: 'Unite teams, records, and operational metrics in one structured environment.' },
      { phase: '03. Deliver', action: 'Launch coordinated operations with clear permissions and reporting views.' },
    ],
  },
  {
    slug: 'logistics-supply-chain-solutions',
    title: 'Logistics & Supply Chain Solutions',
    titleId: 'Solusi Logistik & Rantai Pasok',
    shortSummary:
      'Connect procurement, inventory, warehousing, and distribution into one coordinated operational flow.',
    shortSummaryId:
      'Hubungkan pengadaan, inventaris, pergudangan, dan distribusi dalam satu alur operasional yang terkoordinasi.',
    challenge:
      'Lack of real-time alignment between purchasing, warehouse stock levels, and outbound logistics often creates stockouts, excess holding costs, and delivery friction.',
    keyCapabilities: [
      'Supply Chain & Procurement Coordination',
      'Inventory & Stock Control Tracking',
      'Warehouse Operations Management',
      'Logistics Coordination & Distribution Visibility',
    ],
    businessBenefits: [
      'Improved visibility across incoming materials and outbound shipments',
      'Reduced inventory discrepancies across storage locations',
      'Closer alignment between demand planning, warehousing, and transport',
    ],
    softwareCapability:
      'Integrated inventory ledgers, warehouse movement tracking, and supply chain status boards connecting purchasing with distribution.',
    processConnection:
      'Links purchase orders, warehouse receiving, storage tracking, and shipment scheduling into a continuous operational record.',
    expectedValue:
      'More predictable fulfillment, streamlined warehouse coordination, and actionable supply chain transparency.',
    image: SITE_CONFIG.assets.pillarLogistics,
    imageAlt: 'Modern logistics hub and warehouse distribution aisles',
    relatedProductSlugs: ['nusa-supply-chain-suite', 'nusa-operations-suite'],
    deliverySteps: [
      { phase: '01. Connect', action: 'Synchronize procurement orders, stock movements, and dispatch schedules.' },
      { phase: '02. Standardize', action: 'Establish unified stock visibility across warehouses and distribution routes.' },
      { phase: '03. Improve', action: 'Refine replenishment thresholds and turnaround using operational analytics.' },
    ],
  },
  {
    slug: 'digital-integration-solutions',
    title: 'Digital Integration Solutions',
    titleId: 'Solusi Integrasi Digital',
    shortSummary:
      'Modernize legacy operations through unified digital systems, ERP bridges, and structured enterprise data foundations.',
    shortSummaryId:
      'Modernisasi sistem lama melalui platform digital terpadu, integrasi ERP, dan fondasi data perusahaan yang terstruktur.',
    challenge:
      'Organizations running isolated software and manual reporting struggle to gain a single trustworthy view of operations across teams.',
    keyCapabilities: [
      'Unified Digital Platforms & Connected Applications',
      'ERP, Accounting & Operational System Integration',
      'Structured Data Management & Governance',
      'Business Intelligence & Executive Analytics',
    ],
    businessBenefits: [
      'Eliminates fragmented data silos across business units',
      'Prepares organizational data for reliable analytics and AI assistance',
      'Modular system architecture that adapts as business requirements evolve',
    ],
    softwareCapability:
      'API-first web application design, clean integration bridges powered by Palapa, and structured reporting built on reliable cloud infrastructure.',
    processConnection:
      'Bridges existing ERP, finance, and operational databases into one cohesive digital experience.',
    expectedValue:
      'Clean architectural modernization without disrupting day-to-day business continuity.',
    image: SITE_CONFIG.assets.pillarDigital,
    imageAlt: 'Integrated digital enterprise architecture and connected systems',
    relatedProductSlugs: ['nusa-integration-hub', 'nusa-operations-suite'],
    deliverySteps: [
      { phase: '01. Assess', action: 'Audit existing software tools, spreadsheets, and integration pain points.' },
      { phase: '02. Bridge', action: 'Design unified data models and clean API connectors between core systems.' },
      { phase: '03. Scale', action: 'Roll out modern role-based views built for high adoption.' },
    ],
  },
  {
    slug: 'ai-assisted-operations',
    title: 'AI-Assisted Operations',
    titleId: 'Operasional Berbantuan AI',
    shortSummary:
      'Apply practical, human-supervised AI assistants powered by Palapa for knowledge retrieval, structured analysis, and operational support.',
    shortSummaryId:
      'Terapkan asisten AI berbasis Palapa yang diawasi manusia untuk pencarian pengetahuan, analisis terstruktur, dan dukungan kerja.',
    challenge:
      'Standalone consumer AI tools lack organizational context, permission boundaries, and traceability—making them risky for real business work.',
    keyCapabilities: [
      'Context-Aware Company Knowledge Retrieval',
      'Guided Operational & Market Decision Support',
      'Automated Document Summarization & Drafting',
      'Human-in-the-Loop Governance & Audit Trails',
    ],
    businessBenefits: [
      'Reduces time spent searching across dispersed SOPs, manuals, and records',
      'Preserves human accountability with explicit source citations and review steps',
      'Turns institutional knowledge into accessible daily guidance',
    ],
    softwareCapability:
      'Palapa Intelligence Layer connecting authorized company documents, specialized role assistants, and explicit human review gates.',
    processConnection:
      'Embeds directly inside Company Documents, Projects, and Business Operations rather than sitting in an isolated chat tab.',
    expectedValue:
      'Faster investigation, consistent knowledge sharing, and trustworthy AI adoption across teams.',
    image: SITE_CONFIG.assets.innovationLab,
    imageAlt: 'Applied intelligent systems and research engineering environment',
    relatedProductSlugs: ['nusa-ai-assistants', 'nusa-documents-approvals'],
    deliverySteps: [
      { phase: '01. Ground', action: 'Index approved organizational policies, SOPs, and structured records.' },
      { phase: '02. Govern', action: 'Configure role permissions and mandatory human approval gates.' },
      { phase: '03. Assist', action: 'Deploy specialized AI assistants supporting daily business execution.' },
    ],
  },
  {
    slug: 'industrial-engineering-solutions',
    title: 'Industrial & Engineering Solutions',
    titleId: 'Solusi Industri & Rekayasa',
    shortSummary:
      'Support industrial plants, utilities, and engineering teams with connected asset visibility, technical sourcing, and project tracking.',
    shortSummaryId:
      'Dukung fasilitas industri, utilitas, dan tim rekayasa dengan visibilitas aset, pengadaan teknis, dan pelacakan proyek terpadu.',
    challenge:
      'Asset-intensive and engineering organizations balance complex machinery, technical revisions, and multi-vendor sourcing across demanding operating schedules.',
    keyCapabilities: [
      'Operational Visibility & Asset Tracking',
      'Reliability & Maintenance Coordination',
      'Technical Procurement & Specification Alignment',
      'Engineering Project Milestone Governance',
    ],
    businessBenefits: [
      'Stronger coordination between operations, maintenance, and procurement',
      'Consistent asset context linking equipment history with technical references',
      'Structured escalation from field inspection findings to corrective execution',
    ],
    softwareCapability:
      'Structured asset records, document revision tracking, and engineering project coordination connected directly to NUSA AI Assistants.',
    processConnection:
      'Links field inspection notes and equipment histories with engineering reviews and spare-parts readiness.',
    expectedValue:
      'Higher operational clarity and disciplined coordination across technical and commercial teams.',
    image: SITE_CONFIG.assets.industryEngineering,
    imageAlt: 'Modern engineering and industrial infrastructure coordination',
    relatedProductSlugs: ['nusa-integration-hub', 'nusa-operations-suite'],
    deliverySteps: [
      { phase: '01. Baseline', action: 'Map asset criticality, maintenance records, and technical documentation.' },
      { phase: '02. Connect', action: 'Link equipment structures, engineering specs, and procurement reviews.' },
      { phase: '03. Monitor', action: 'Establish unified visibility and continuous reliability tracking.' },
    ],
  },
];
