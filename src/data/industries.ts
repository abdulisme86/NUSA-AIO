import { SITE_CONFIG } from './siteConfig';

export interface IndustryEntry {
  slug: string;
  name: string;
  nameId: string;
  image: string;
  visualTheme: string;
  visualThemeId: string;
  overview: string;
  overviewId: string;
  focusModules: string[];
  typicalChallenges: string[];
  softwareApplications: string[];
  relevantProductSlugs: string[];
  relevantSolutionSlugs: string[];
}

export const INDUSTRIES_CATALOG: IndustryEntry[] = [
  {
    slug: 'manufacturing-industrial',
    name: 'Manufacturing & Industrial',
    nameId: 'Manufaktur & Industri',
    image: SITE_CONFIG.assets.industryManufacturing,
    visualTheme: 'Production, Quality & Plant Operations',
    visualThemeId: 'Produksi, Mutu & Operasi Pabrik',
    overview:
      'Manufacturing and industrial organizations require tight alignment between production schedules, equipment reliability, material availability, and controlled quality documentation.',
    overviewId:
      'Perusahaan manufaktur dan industri membutuhkan keselarasan antara jadwal produksi, keandalan peralatan, ketersediaan material, dan dokumen mutu.',
    focusModules: ['Business Operations', 'Documents', 'Analytics'],
    typicalChallenges: [
      'Disconnected production logs, maintenance histories, and material procurement schedules',
      'Unplanned line interruptions caused by reactive maintenance and spare-part delays',
      'Manual data consolidation across shop-floor shifts and leadership',
    ],
    softwareApplications: [
      'Integrated plant operations and cross-team coordination',
      'Maintenance, reliability, and SOP document control tracking',
      'Procurement and critical spare-parts readiness visibility',
    ],
    relevantProductSlugs: ['nusa-operations-suite', 'nusa-integration-hub'],
    relevantSolutionSlugs: ['industrial-engineering-solutions', 'business-operations-solutions'],
  },
  {
    slug: 'engineering-construction',
    name: 'Engineering & Construction',
    nameId: 'Rekayasa & Konstruksi',
    image: SITE_CONFIG.assets.industryEngineering,
    visualTheme: 'Projects, Sourcing & Handover',
    visualThemeId: 'Proyek, Pengadaan & Serah Terima',
    overview:
      'Engineering and construction firms coordinate multidisciplinary teams, technical procurement packages, subcontractors, and multi-stage handover deliverables across projects.',
    overviewId:
      'Perusahaan rekayasa dan konstruksi mengoordinasikan tim lintas disiplin, pengadaan teknis, subkontraktor, dan serah terima bertahap.',
    focusModules: ['Projects', 'Documents', 'People & Teams'],
    typicalChallenges: [
      'Specification revisions and project approvals scattered across disconnected email chains',
      'Procurement delays caused by misalignment between engineering schedules and sourcing',
      'Fragmented documentation during commissioning and client handover',
    ],
    softwareApplications: [
      'Technical document control and revision approval tracking',
      'Engineering coordination and project milestone visibility',
      'Structured technical procurement and vendor tracking',
    ],
    relevantProductSlugs: ['nusa-documents-approvals', 'nusa-operations-suite'],
    relevantSolutionSlugs: ['industrial-engineering-solutions', 'business-operations-solutions'],
  },
  {
    slug: 'trading-distribution',
    name: 'Trading & Distribution',
    nameId: 'Perdagangan & Distribusi',
    image: SITE_CONFIG.assets.industryTrading,
    visualTheme: 'Multi-Channel Trade & Fulfillment',
    visualThemeId: 'Perdagangan Multi-Kanal & Pemenuhan Pesanan',
    overview:
      'Trading and distribution enterprises succeed through accurate inventory visibility, responsive quotation and order approvals, supplier coordination, and dependable delivery turnaround.',
    overviewId:
      'Perusahaan perdagangan dan distribusi mengandalkan visibilitas stok akurat, persetujuan penawaran cepat, koordinasi pemasok, dan pengiriman tepat waktu.',
    focusModules: ['Business Operations', 'Analytics', 'Integrations'],
    typicalChallenges: [
      'Inventory discrepancies across multiple warehouses and sales channels',
      'Manual quotation and order administration slowing down fulfillment cycles',
      'Limited visibility into fast-moving stock levels and supplier lead times',
    ],
    softwareApplications: [
      'Inventory and multi-location warehouse coordination',
      'Quotation and order-to-fulfillment approval routing',
      'Business performance and commercial KPI dashboards',
    ],
    relevantProductSlugs: ['nusa-supply-chain-suite', 'nusa-operations-suite'],
    relevantSolutionSlugs: ['logistics-supply-chain-solutions', 'business-operations-solutions'],
  },
  {
    slug: 'professional-services',
    name: 'Professional Services',
    nameId: 'Jasa Profesional',
    image: SITE_CONFIG.assets.industryServices,
    visualTheme: 'Client Delivery & Institutional Knowledge',
    visualThemeId: 'Pengiriman Layanan Klien & Basis Pengetahuan',
    overview:
      'Consulting, advisory, and specialized service organizations need structured client pipelines, project milestone governance, deliverable reviews, and searchable institutional knowledge.',
    overviewId:
      'Firma konsultansi dan jasa profesional membutuhkan pengelolaan proyek klien, tata kelola persetujuan dokumen, dan pengetahuan internal yang mudah dicari.',
    focusModules: ['Projects', 'AI Assistants', 'Documents'],
    typicalChallenges: [
      'Client deliverables and proposals isolated in local folders without shared visibility',
      'Manual tracking of project progress, approvals, and team resource allocation',
      'Difficulty preserving institutional expertise across completed client engagements',
    ],
    softwareApplications: [
      'Client engagement tracking and structured project planning',
      'Controlled deliverable review and digital approval routing',
      'AI-assisted search across internal templates and past insights',
    ],
    relevantProductSlugs: ['nusa-operations-suite', 'nusa-ai-assistants'],
    relevantSolutionSlugs: ['business-operations-solutions', 'ai-assisted-operations'],
  },
  {
    slug: 'logistics-supply-chain',
    name: 'Logistics & Supply Chain',
    nameId: 'Logistik & Rantai Pasok',
    image: SITE_CONFIG.assets.industryLogistics,
    visualTheme: 'Warehousing, Dispatch & SLA Flow',
    visualThemeId: 'Pergudangan, Pengiriman & Kepatuhan SLA',
    overview:
      'Logistics and supply chain operators connect warehousing hubs, dispatch handovers, compliance paperwork, and vendor SLAs across distributed networks.',
    overviewId:
      'Operator logistik dan rantai pasok menyelaraskan gudang, koordinasi pengiriman, dokumen kepatuhan, dan pemantauan SLA pemasok.',
    focusModules: ['Business Operations', 'Integrations', 'Analytics'],
    typicalChallenges: [
      'Manual dispatch coordination and fragmented shipment status updates',
      'Bottlenecks between warehouse staging, carrier handovers, and documentation',
      'Difficulty isolating recurring route delays or turnaround inefficiencies',
    ],
    softwareApplications: [
      'Warehouse and supply chain visibility dashboards',
      'Standardized shipping checklists and SLA escalation queues',
      'Operational exception analytics and partner performance views',
    ],
    relevantProductSlugs: ['nusa-supply-chain-suite', 'nusa-documents-approvals'],
    relevantSolutionSlugs: ['logistics-supply-chain-solutions', 'digital-integration-solutions'],
  },
  {
    slug: 'corporate-business-services',
    name: 'Corporate & Regional Enterprises',
    nameId: 'Korporasi & Grup Usaha Regional',
    image: SITE_CONFIG.assets.industryEnterprise,
    visualTheme: 'Multi-Unit Governance & Expansion',
    visualThemeId: 'Tata Kelola Multi-Unit & Ekspansi Regional',
    overview:
      'Corporate groups operating across Indonesia and Asia require one governed digital ecosystem connecting company policies, cross-department execution, ERP integration, and executive analytics.',
    overviewId:
      'Grup usaha di Indonesia dan Asia membutuhkan satu ekosistem digital terkelola yang menyatukan kebijakan perusahaan, eksekusi lintas divisi, integrasi ERP, dan analitik eksekutif.',
    focusModules: ['Company', 'Analytics', 'AI Assistants'],
    typicalChallenges: [
      'Siloed software tools across business units, divisions, and regional offices',
      'Slow executive reporting due to incompatible data definitions across systems',
      'Evaluating permission-scoped AI adoption across proprietary business knowledge',
    ],
    softwareApplications: [
      'Cross-unit governance, policy control, and audit readiness',
      'Unified executive analytics and department performance rollups',
      'AI assistants strictly scoped to organizational roles and permissions',
    ],
    relevantProductSlugs: ['nusa-integration-hub', 'nusa-ai-assistants'],
    relevantSolutionSlugs: ['digital-integration-solutions', 'ai-assisted-operations'],
  },
];
