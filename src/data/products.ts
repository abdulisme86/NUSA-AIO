export type ProductStatus = 'Available' | 'In Development' | 'Planned';

export type ProductCategory =
  | 'Business Operations & Management'
  | 'Documents & Approvals'
  | 'Supply Chain & Logistics'
  | 'Data & Integrations'
  | 'AI Assistants';

export type PreviewModuleKey =
  | 'overview'
  | 'mr-palapa'
  | 'assets'
  | 'engineering'
  | 'operations'
  | 'data'
  | 'intelligence'
  | 'reports';

export interface ProductEntry {
  slug: string;
  name: string;
  category: ProductCategory;
  status: ProductStatus;
  shortDescription: string;
  introduction: string;
  keyCapabilities: string[];
  challenges: string[];
  keyFeatures: string[];
  workflow: { stage: string; detail: string }[];
  targetUsers: string[];
  relatedSolutionSlugs: string[];
  previewModule: PreviewModuleKey;
  workplaceTarget: string;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Business Operations & Management',
  'Documents & Approvals',
  'Supply Chain & Logistics',
  'Data & Integrations',
  'AI Assistants',
];

export const PRODUCTS_CATALOG: ProductEntry[] = [
  {
    slug: 'nusa-operations-suite',
    name: 'NUSA Operations & Projects Hub',
    category: 'Business Operations & Management',
    status: 'Available',
    shortDescription:
      'Unified web platform organizing company priorities, cross-team tasks, projects, and daily execution in one connected environment.',
    introduction:
      'Built inside the single NUSA application, the Operations & Projects Hub brings leadership visibility, team tasks, and milestone tracking together without juggling separate tools.',
    keyCapabilities: [
      'Role-aware dashboard & executive priorities',
      'Operational activity overview & milestone tracking',
      'Cross-department task & approval coordination',
    ],
    challenges: [
      'Teams switching constantly between spreadsheets, chat threads, and disconnected task trackers.',
      'Lack of shared operational context across leadership, business teams, and engineering.',
      'Manual status compilation slowing down weekly operational reviews.',
    ],
    keyFeatures: [
      'Single clean interface shared across every role',
      'Real task status tracking and organization-scoped records',
      'Configurable project stages and priority queues',
      'Responsive architecture built for desktop, tablet, and mobile access',
    ],
    workflow: [
      { stage: '01. Understand', detail: 'Review departmental priorities, active initiatives, and pending approvals.' },
      { stage: '02. Connect', detail: 'Link operational tasks, supporting documents, and accountable owners.' },
      { stage: '03. Improve', detail: 'Track completion patterns and resolve operational bottlenecks.' },
    ],
    targetUsers: ['Executives', 'Operations Leaders', 'Project Managers', 'Growing Businesses'],
    relatedSolutionSlugs: ['business-operations-solutions', 'digital-integration-solutions'],
    previewModule: 'overview',
    workplaceTarget: '/app',
  },
  {
    slug: 'nusa-documents-approvals',
    name: 'Documents & Approval Center',
    category: 'Documents & Approvals',
    status: 'Available',
    shortDescription:
      'Structured document repository, SOP library, and traceable review routing built to keep critical company records organized.',
    introduction:
      'Centralizes operational SOPs, policies, contracts, technical specifications, and review records inside one permission-scoped library.',
    keyCapabilities: [
      'Categorized business & technical document repository',
      'Direct indexing for AI assistant grounded search',
      'Structured review & approval checkpoints',
    ],
    challenges: [
      'Critical procedures and contract documents scattered across personal drives and email attachments.',
      'Uncertainty over which document revision is currently approved for operational use.',
      'Delayed procurement and administrative approvals without audit trails.',
    ],
    keyFeatures: [
      'Centralized document library with category and department metadata',
      'Upload and structured text extraction for searchable indexing',
      'Permission-scoped access aligned with user roles',
      'Clear revision awareness for teams and leadership',
    ],
    workflow: [
      { stage: '01. Organize', detail: 'Store SOPs, policies, and technical references by business unit.' },
      { stage: '02. Review', detail: 'Route updates through structured human approval checkpoints.' },
      { stage: '03. Retrieve', detail: 'Access approved records instantly via global search or AI Assistants.' },
    ],
    targetUsers: ['Administration', 'Procurement Teams', 'Quality & Governance', 'Engineering Leads'],
    relatedSolutionSlugs: ['business-operations-solutions', 'industrial-engineering-solutions'],
    previewModule: 'engineering',
    workplaceTarget: '/app/documents',
  },
  {
    slug: 'nusa-supply-chain-suite',
    name: 'Supply Chain & Logistics Module',
    category: 'Supply Chain & Logistics',
    status: 'Planned',
    shortDescription:
      'Planned modular extension connecting procurement requests, warehouse stock levels, inventory movements, and distribution tracking.',
    introduction:
      'Designed on the NUSA roadmap to unify purchasing approvals, warehouse tracking, and outbound logistics visibility under one platform.',
    keyCapabilities: [
      'Inventory visibility across warehouses and locations',
      'Procurement request to receiving reconciliation',
      'Logistics coordination & shipment milestone tracking',
    ],
    challenges: [
      'Stock discrepancies between warehouse spreadsheets and purchasing records.',
      'Limited visibility into incoming supplier lead times and distribution schedules.',
      'Manual coordination overhead between warehouse teams, carriers, and customers.',
    ],
    keyFeatures: [
      'Real-time stock ledger & threshold alerts (planned)',
      'Inbound receiving and outbound dispatch coordination',
      'Supplier order and lead-time tracking view',
      'ERP and accounting API integration readiness',
    ],
    workflow: [
      { stage: '01. Align', detail: 'Unify purchasing, warehouse movements, and dispatch schedules.' },
      { stage: '02. Spot Risks', detail: 'Surface stock imbalances and fulfillment bottlenecks early.' },
      { stage: '03. Optimize', detail: 'Improve inventory turnover and delivery predictability.' },
    ],
    targetUsers: ['Supply Chain Managers', 'Warehouse Supervisors', 'Logistics Coordinators', 'Distributors'],
    relatedSolutionSlugs: ['logistics-supply-chain-solutions', 'industrial-engineering-solutions'],
    previewModule: 'assets',
    workplaceTarget: '/app/operations',
  },
  {
    slug: 'nusa-integration-hub',
    name: 'Palapa Integration & Data Hub',
    category: 'Data & Integrations',
    status: 'In Development',
    shortDescription:
      'API-first integration foundation bridging existing ERP, accounting, messaging, and operational data into NUSA Analytics.',
    introduction:
      'Powered by Palapa, the Integration Hub enables NUSA organizations to exchange structured data cleanly without replacing dependable core systems.',
    keyCapabilities: [
      'Unified data schema & REST API connectivity',
      'Webhook & external connector architecture',
      'Executive analytics & operational reporting views',
    ],
    challenges: [
      'Disconnected ERP, finance, and field systems lacking a shared source of truth.',
      'Manual weekly spreadsheet consolidation for leadership reporting.',
      'High cost and fragility of point-to-point integration scripts.',
    ],
    keyFeatures: [
      'Service-oriented REST endpoints and event webhooks',
      'Cross-department performance & exception overview',
      'Structured operational report generation',
      'Role-scoped access control across connected sources',
    ],
    workflow: [
      { stage: '01. Connect', detail: 'Link existing software systems and operational data streams cleanly.' },
      { stage: '02. Structure', detail: 'Normalize key metrics into accessible executive views.' },
      { stage: '03. Expand', detail: 'Add regional or partner integrations without rebuilding core software.' },
    ],
    targetUsers: ['IT & Architecture Leads', 'Enterprise Operations', 'Data & Analytics Teams'],
    relatedSolutionSlugs: ['digital-integration-solutions', 'industrial-engineering-solutions'],
    previewModule: 'data',
    workplaceTarget: '/app/integrations',
  },
  {
    slug: 'nusa-ai-assistants',
    name: 'NUSA AI Assistants (Powered by Palapa)',
    category: 'AI Assistants',
    status: 'Available',
    shortDescription:
      'Role-scoped AI assistants grounded in your authorized company documents for research, analysis, drafting, and operational support.',
    introduction:
      'Driven by the Palapa Intelligence Layer, NUSA AI Assistants augment human teams while respecting strict permission boundaries and human sign-off rules.',
    keyCapabilities: [
      'Document-grounded question answering & summaries',
      'Specialized assistant roles across business functions',
      'Mandatory human approval before critical actions',
    ],
    challenges: [
      'Unconstrained public AI tools producing unverified answers without company context.',
      'Hours lost manually cross-referencing policies, vendor specs, and historical logs.',
      'Need for auditable, permission-aware AI tools inside daily business operations.',
    ],
    keyFeatures: [
      'Interactive assistant interface integrated directly inside NUSA',
      'Source-grounded answer synthesis linked to Company Documents',
      'Organization-isolated context and conversation history',
      'Clear human accountability on every decision and draft',
    ],
    workflow: [
      { stage: '01. Ask', detail: 'Query operational status, policies, or research topics naturally.' },
      { stage: '02. Review', detail: 'Verify structured recommendations backed by authorized company records.' },
      { stage: '03. Approve', detail: 'Keep final decisions and external commitments with human owners.' },
    ],
    targetUsers: ['Executives', 'Analysts', 'Operations Supervisors', 'Business Development'],
    relatedSolutionSlugs: ['ai-assisted-operations', 'digital-integration-solutions'],
    previewModule: 'mr-palapa',
    workplaceTarget: '/app/ai-assistants',
  },
];
