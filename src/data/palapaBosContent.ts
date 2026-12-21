export interface BilingualText {
  en: string;
  id: string;
}

export interface ChallengeItem {
  id: string;
  title: BilingualText;
  description: BilingualText;
  spanWide?: boolean;
}

export type DomainMaturity = 'Preview Available' | 'In Development' | 'Planned';

export interface BusinessDomain {
  code: string;
  slug: string;
  title: BilingualText;
  maturity: DomainMaturity;
  description: BilingualText;
  features: string[];
}

export interface ConfiguratorModule {
  id: string;
  name: string;
  domain: string;
  defaultActive: boolean;
  statusNote: DomainMaturity;
  summary: BilingualText;
}

export interface IndustrySolutionItem {
  slug: string;
  name: BilingualText;
  focusModules: string[];
  workflowSummary: BilingualText;
  processTailoring: BilingualText;
  image: string;
}

export interface SubscriptionTier {
  id: string;
  name: string;
  audience: BilingualText;
  description: BilingualText;
  capacitySummary: BilingualText;
  ctaLabel: BilingualText;
  ctaInquiry: string;
  featured?: boolean;
  highlights: BilingualText[];
}

export interface FaqEntry {
  question: BilingualText;
  answer: BilingualText;
}

export const HERO_CONTENT = {
  eyebrow: {
    en: 'INTELLIGENT BUSINESS OPERATING SYSTEM',
    id: 'SISTEM OPERASI BISNIS CERDAS',
  },
  headlineLine1: {
    en: 'Run Your Entire Business.',
    id: 'Kelola Seluruh Bisnis Anda.',
  },
  headlineLine2: {
    en: 'All in One Platform.',
    id: 'Semua dalam Satu Platform.',
  },
  descriptionLead: {
    en: 'PALAPA BOS brings your business functions, processes, people, and information together in one intelligent and configurable platform.',
    id: 'PALAPA BOS menyatukan fungsi bisnis, proses, tim, dan informasi dalam satu platform cerdas yang dapat dikonfigurasi.',
  },
  descriptionSub: {
    en: 'Activate what you need. Connect what matters. Grow without limits.',
    id: 'Aktifkan modul yang dibutuhkan. Hubungkan yang utama. Tumbuh tanpa sekat.',
  },
  primaryCta: { en: 'Explore PALAPA BOS', id: 'Jelajahi PALAPA BOS' },
  secondaryCta: { en: 'Request a Demo', id: 'Minta Demo' },
  microcopy: {
    en: 'One platform. Flexible modules. Connected operations.',
    id: 'Satu platform. Modul fleksibel. Operasi terhubung.',
  },
};

export const TRUST_VALUE_STRIP = [
  {
    id: 'all-in-one',
    title: { en: 'All-in-One Business Platform', id: 'Platform Bisnis Terpadu' },
    detail: { en: 'Unified workspace across departments', id: 'Ruang kerja terintegrasi lintas divisi' },
  },
  {
    id: 'modular',
    title: { en: 'Modular & Configurable', id: 'Modular & Dapat Dikonfigurasi' },
    detail: { en: 'Enable only active capabilities needed', id: 'Aktifkan modul sesuai kesiapan organisasi' },
  },
  {
    id: 'connected',
    title: { en: 'Connected Business Processes', id: 'Proses Bisnis Terhubung' },
    detail: { en: 'Structured handovers without silos', id: 'Alur kerja terstruktur tanpa silo data' },
  },
  {
    id: 'copilot',
    title: { en: 'AI-Powered Business Copilot', id: 'Kopilot Bisnis Berbasis AI' },
    detail: { en: 'Pak BOS decision & workflow support', id: 'Dukungan analisis & kerja bersama Pak BOS' },
  },
];

export const BUSINESS_CHALLENGES: ChallengeItem[] = [
  {
    id: 'disconnected-systems',
    title: { en: 'Disconnected Systems', id: 'Sistem yang Terpisah' },
    description: {
      en: 'Departments run isolated tools that do not share operational records, creating duplicate entry and data conflict.',
      id: 'Departemen memakai aplikasi terpisah tanpa berbagi data, memicu input ganda dan ketidaksinkronan.',
    },
    spanWide: true,
  },
  {
    id: 'manual-workflows',
    title: { en: 'Manual Workflows', id: 'Alur Kerja Manual' },
    description: {
      en: 'Approvals, requests, and escalations stall inside long email threads and informal chat messages.',
      id: 'Persetujuan dan permintaan operasional tertahan di dalam rangkaian email dan pesan singkat.',
    },
  },
  {
    id: 'scattered-documents',
    title: { en: 'Scattered Documents', id: 'Dokumen Tersebar' },
    description: {
      en: 'Policies, SOPs, contracts, and vendor specs sit across local folders without version clarity.',
      id: 'SOP, kebijakan, kontrak, dan dokumen teknis tersebar di folder terpisah tanpa kejelasan revisi.',
    },
  },
  {
    id: 'limited-visibility',
    title: { en: 'Limited Business Visibility', id: 'Visibilitas Bisnis Terbatas' },
    description: {
      en: 'Leaders wait days for status updates because project, supply, and operational data live separately.',
      id: 'Pimpinan harus menunggu rekap manual karena data proyek, suplai, dan operasi tidak terhubung.',
    },
  },
  {
    id: 'difficult-monitoring',
    title: { en: 'Difficult Performance Monitoring', id: 'Pemantauan Kinerja Sulit' },
    description: {
      en: 'KPIs are compiled manually on spreadsheets instead of reflecting structured operational activity.',
      id: 'KPI disusun manual di spreadsheet alih-alih mencerminkan aktivitas operasional yang terstruktur.',
    },
  },
  {
    id: 'repetitive-admin',
    title: { en: 'Repetitive Administrative Work', id: 'Pekerjaan Administrasi Berulang' },
    description: {
      en: 'Skilled managers and staff spend hours chasing statuses, copying files, and formatting routine reports.',
      id: 'Staf dan manajer menghabiskan waktu berjam-jam mengejar status serta menyalin laporan rutin.',
    },
    spanWide: true,
  },
];

export const SOLUTION_BENEFITS = [
  {
    title: { en: 'Centralized Business Management', id: 'Manajemen Bisnis Terpusat' },
    detail: {
      en: 'Manage governance, workflows, projects, and reporting inside one unified interface.',
      id: 'Kelola tata kelola, alur kerja, proyek, dan pelaporan dari satu antarmuka terpadu.',
    },
  },
  {
    title: { en: 'Integrated Workflows', id: 'Alur Kerja Terintegrasi' },
    detail: {
      en: 'Connect requests, approvals, tasks, and notifications automatically across teams.',
      id: 'Hubungkan permintaan, persetujuan, tugas, dan tindak lanjut lintas tim secara terstruktur.',
    },
  },
  {
    title: { en: 'Unified Information', id: 'Informasi Terkonsolidasi' },
    detail: {
      en: 'Keep documents, operational records, and audit trails linked to real business objects.',
      id: 'Satukan dokumen, catatan operasional, dan jejak audit agar selalu mudah ditelusuri.',
    },
  },
  {
    title: { en: 'Real-Time Visibility', id: 'Visibilitas Operasional Jelas' },
    detail: {
      en: 'Give directors and department managers clear insight into priorities and bottlenecks.',
      id: 'Berikan visibilitas menyeluruh bagi direksi dan manajer terhadap progres serta hambatan.',
    },
  },
  {
    title: { en: 'Configurable Modules', id: 'Modul Dapat Dikonfigurasi' },
    detail: {
      en: 'Activate only the capabilities your company uses today and expand as you scale.',
      id: 'Aktifkan hanya modul yang diperlukan saat ini dan tambah secara bertahap.',
    },
  },
  {
    title: { en: 'Intelligent Business Insights', id: 'Wawasan Bisnis Cerdas' },
    detail: {
      en: 'Pair structured KPI analytics with Pak BOS copilot summaries grounded in authorized data.',
      id: 'Padukan analitik KPI terstruktur dengan ringkasan Pak BOS berbasis data terotorisasi.',
    },
  },
];

export const BUSINESS_DOMAINS: BusinessDomain[] = [
  {
    code: '01',
    slug: 'management-governance',
    title: { en: 'Management & Governance', id: 'Manajemen & Tata Kelola' },
    maturity: 'Preview Available',
    description: {
      en: 'Centralize integrated management systems, controlled documents, audits, and compliance registers.',
      id: 'Pusatkan sistem manajemen terintegrasi, kontrol dokumen, audit, dan kepatuhan.',
    },
    features: [
      'Integrated Management System',
      'Document Control',
      'Quality Management',
      'Audit Management',
      'Risk Management',
      'Compliance Management',
    ],
  },
  {
    code: '02',
    slug: 'process-productivity',
    title: { en: 'Process & Productivity', id: 'Proses & Produktivitas' },
    maturity: 'Preview Available',
    description: {
      en: 'Standardize daily approvals, digital forms, task queues, and SLA accountability across departments.',
      id: 'Standarisasi persetujuan, formulir digital, tugas tim, dan pemantauan SLA.',
    },
    features: [
      'Workflow Management',
      'Digital Forms',
      'Approval Management',
      'Task Management',
      'Process Automation',
      'SLA Monitoring',
    ],
  },
  {
    code: '03',
    slug: 'project-operations',
    title: { en: 'Project & Operations', id: 'Proyek & Operasional' },
    maturity: 'Preview Available',
    description: {
      en: 'Coordinate project portfolios, resource allocation, plant assets, and maintenance tracking.',
      id: 'Koordinasikan portofolio proyek, alokasi sumber daya, aset, dan pemeliharaan.',
    },
    features: [
      'Project Management',
      'Project Portfolio',
      'Resource Management',
      'Asset Management',
      'Maintenance Management',
      'Operational Monitoring',
    ],
  },
  {
    code: '04',
    slug: 'customer-commercial',
    title: { en: 'Customer & Commercial', id: 'Pelanggan & Komersial' },
    maturity: 'In Development',
    description: {
      en: 'Organize customer relationships, sales pipelines, quotations, orders, and service follow-ups.',
      id: 'Kelola hubungan pelanggan, pipeline penjualan, penawaran, pesanan, dan layanan.',
    },
    features: [
      'Customer Relationship Management',
      'Lead Management',
      'Sales Pipeline',
      'Quotation Management',
      'Order Management',
      'Customer Service',
    ],
  },
  {
    code: '05',
    slug: 'supply-chain-logistics',
    title: { en: 'Supply Chain & Logistics', id: 'Rantai Pasok & Logistik' },
    maturity: 'Planned',
    description: {
      en: 'Connect procurement, vendor records, inventory movements, warehousing, and logistics visibility.',
      id: 'Hubungkan pengadaan, manajemen vendor, inventaris, gudang, dan visibilitas distribusi.',
    },
    features: [
      'Procurement Management',
      'Vendor Management',
      'Inventory Management',
      'Warehouse Management',
      'Logistics Management',
      'Supply Chain Visibility',
    ],
  },
  {
    code: '06',
    slug: 'people-organization',
    title: { en: 'People & Organization', id: 'SDM & Organisasi' },
    maturity: 'Planned',
    description: {
      en: 'Align employee directories, attendance records, learning tracks, and organizational competencies.',
      id: 'Selaraskan data karyawan, kehadiran, pembelajaran, kompetensi, dan struktur organisasi.',
    },
    features: [
      'Human Resource Management',
      'Employee Management',
      'Attendance Management',
      'Learning Management',
      'Competency Management',
      'Organization Management',
    ],
  },
  {
    code: '07',
    slug: 'finance-performance',
    title: { en: 'Finance & Performance', id: 'Keuangan & Kinerja' },
    maturity: 'In Development',
    description: {
      en: 'Monitor operational budgets, expenses, cost controls, KPI targets, and management reports.',
      id: 'Pantau anggaran, pengeluaran, pengendalian biaya, target KPI, dan laporan manajemen.',
    },
    features: [
      'Budget Management',
      'Expense Management',
      'Cost Control',
      'KPI Management',
      'Business Reporting',
      'Performance Monitoring',
    ],
  },
  {
    code: '08',
    slug: 'intelligence-integration',
    title: { en: 'Intelligence & Integration', id: 'Intelijen & Integrasi' },
    maturity: 'Preview Available',
    description: {
      en: 'Unite executive BI analytics, Pak BOS AI Copilot, and structured API connectivity.',
      id: 'Satukan dasbor eksekutif BI, Pak BOS AI Copilot, dan integrasi data via API.',
    },
    features: [
      'Business Intelligence',
      'Executive Dashboard',
      'Business Analytics',
      'AI Business Copilot',
      'Data Integration',
      'API Connectivity',
    ],
  },
];

export const CONFIGURATOR_STEPS = [
  { step: '01', label: { en: 'Select business functions', id: 'Pilih fungsi bisnis' } },
  { step: '02', label: { en: 'Configure modules and features', id: 'Konfigurasi modul & fitur' } },
  { step: '03', label: { en: 'Assign users and permissions', id: 'Atur pengguna & hak akses' } },
  { step: '04', label: { en: 'Connect business processes', id: 'Hubungkan alur proses' } },
  { step: '05', label: { en: 'Monitor everything in one platform', id: 'Pantau seluruhnya di satu tempat' } },
];

export const CONFIGURATOR_MODULES: ConfiguratorModule[] = [
  {
    id: 'ims',
    name: 'IMS',
    domain: 'Management & Governance',
    defaultActive: true,
    statusNote: 'Preview Available',
    summary: {
      en: 'Integrated management system, SOP control, audit, and compliance readiness.',
      id: 'Sistem manajemen terintegrasi, kontrol dokumen SOP, audit, dan kepatuhan.',
    },
  },
  {
    id: 'workflow',
    name: 'Workflow',
    domain: 'Process & Productivity',
    defaultActive: true,
    statusNote: 'Preview Available',
    summary: {
      en: 'Approval routing, digital forms, task queues, and SLA escalation.',
      id: 'Persetujuan terarah, formulir digital, antrean tugas, dan SLA.',
    },
  },
  {
    id: 'projects',
    name: 'Project Management',
    domain: 'Project & Operations',
    defaultActive: true,
    statusNote: 'Preview Available',
    summary: {
      en: 'Portfolio tracking, project milestones, resources, and deliverables.',
      id: 'Pelacakan portofolio, tahapan proyek, sumber daya, dan hasil kerja.',
    },
  },
  {
    id: 'crm',
    name: 'CRM',
    domain: 'Customer & Commercial',
    defaultActive: false,
    statusNote: 'In Development',
    summary: {
      en: 'Leads, sales pipeline, quotations, and customer account coordination.',
      id: 'Prospek, pipeline penjualan, penawaran, dan koordinasi pelanggan.',
    },
  },
  {
    id: 'procurement',
    name: 'Procurement',
    domain: 'Supply Chain & Logistics',
    defaultActive: false,
    statusNote: 'Planned',
    summary: {
      en: 'Purchase requests, vendor evaluations, and sourcing tracking.',
      id: 'Permintaan pengadaan, evaluasi pemasok, dan pelacakan pembelian.',
    },
  },
  {
    id: 'inventory',
    name: 'Inventory',
    domain: 'Supply Chain & Logistics',
    defaultActive: false,
    statusNote: 'Planned',
    summary: {
      en: 'Stock visibility, warehouse bin tracking, and replenishment alerts.',
      id: 'Visibilitas stok, pengelolaan gudang, dan peringatan persediaan.',
    },
  },
  {
    id: 'bi',
    name: 'Business Intelligence',
    domain: 'Intelligence & Integration',
    defaultActive: true,
    statusNote: 'Preview Available',
    summary: {
      en: 'Executive KPI dashboards, trend analysis, and operational reports.',
      id: 'Dasbor KPI eksekutif, analisis tren, dan laporan operasional.',
    },
  },
  {
    id: 'pak-bos',
    name: 'Pak BOS',
    domain: 'Intelligence & Integration',
    defaultActive: true,
    statusNote: 'Preview Available',
    summary: {
      en: 'Authorized AI business copilot for insights, summaries, and workflow support.',
      id: 'Kopilot bisnis AI terotorisasi untuk wawasan, ringkasan, dan dukungan kerja.',
    },
  },
];

export const PAK_BOS_CAPABILITIES = [
  {
    verb: 'Ask',
    title: { en: 'Ask', id: 'Tanya' },
    detail: {
      en: 'Ask natural questions about operational status, KPIs, and open activities.',
      id: 'Ajukan pertanyaan alami mengenai status operasi, KPI, dan aktivitas berjalan.',
    },
  },
  {
    verb: 'Find',
    title: { en: 'Find', id: 'Temukan' },
    detail: {
      en: 'Locate approved SOPs, project records, and institutional company knowledge.',
      id: 'Temukan SOP resmi, catatan proyek, dan basis pengetahuan perusahaan.',
    },
  },
  {
    verb: 'Analyze',
    title: { en: 'Analyze', id: 'Analisis' },
    detail: {
      en: 'Explore operational trends, department bottlenecks, and recurring exceptions.',
      id: 'Pahami tren operasional, hambatan divisi, dan anomali kinerja.',
    },
  },
  {
    verb: 'Summarize',
    title: { en: 'Summarize', id: 'Ringkas' },
    detail: {
      en: 'Condense lengthy operational reports and weekly activity streams cleanly.',
      id: 'Ringkas laporan operasional panjang dan aktivitas mingguan secara padat.',
    },
  },
  {
    verb: 'Recommend',
    title: { en: 'Recommend', id: 'Rekomendasi' },
    detail: {
      en: 'Receive structured options and next-step considerations backed by context.',
      id: 'Dapatkan opsi langkah tindak lanjut berbasis konteks yang jelas.',
    },
  },
  {
    verb: 'Assist',
    title: { en: 'Assist', id: 'Bantu' },
    detail: {
      en: 'Help draft briefs and prepare authorized workflow submissions for human review.',
      id: 'Bantu menyusun draf dan menyiapkan tindak lanjut sesuai hak akses pengguna.',
    },
  },
];

export const INDUSTRY_SOLUTIONS: IndustrySolutionItem[] = [
  {
    slug: 'manufacturing-industrial',
    name: { en: 'Manufacturing & Industrial', id: 'Manufaktur & Industri' },
    focusModules: ['Project & Operations', 'IMS & Quality', 'Inventory'],
    workflowSummary: {
      en: 'Configured around plant maintenance logs, SOP governance, quality deviations, and spare-parts readiness.',
      id: 'Dikonfigurasi untuk log pemeliharaan pabrik, kontrol SOP, deviasi mutu, dan kesiapan suku cadang.',
    },
    processTailoring: {
      en: 'Shifts production, reliability, and quality teams onto linked asset-level workflows rather than isolated shift spreadsheets.',
      id: 'Menyatukan tim produksi, keandalan, dan mutu dalam alur kerja terhubung per unit aset.',
    },
    image: '/src/assets/images/industry_manufacturing_1796741396274.jpg',
  },
  {
    slug: 'engineering-construction',
    name: { en: 'Engineering & Construction', id: 'Rekayasa & Konstruksi' },
    focusModules: ['Project Portfolio', 'Document Control', 'Procurement'],
    workflowSummary: {
      en: 'Configured for multi-stage milestone governance, technical drawing revisions, subcontractor coordination, and technical sourcing.',
      id: 'Dikonfigurasi untuk tata kelola tahapan proyek, revisi dokumen teknis, koordinasi subkontraktor, dan pengadaan.',
    },
    processTailoring: {
      en: 'Aligns engineering deliverables directly with procurement schedules and site handover approvals.',
      id: 'Menyelaraskan hasil rekayasa langsung dengan jadwal pengadaan dan persetujuan serah terima lapangan.',
    },
    image: '/src/assets/images/industry_engineering_construction_1797076722041.jpg',
  },
  {
    slug: 'trading-distribution',
    name: { en: 'Trading & Distribution', id: 'Perdagangan & Distribusi' },
    focusModules: ['CRM & Orders', 'Inventory', 'Workflow Approvals'],
    workflowSummary: {
      en: 'Configured around quotation approvals, multi-warehouse stock monitoring, order fulfillment, and supplier lead times.',
      id: 'Dikonfigurasi untuk persetujuan penawaran, pantauan stok multi-gudang, pemenuhan pesanan, dan pemasok.',
    },
    processTailoring: {
      en: 'Connects commercial sales teams with warehouse availability and margin KPI visibility.',
      id: 'Menghubungkan tim komersial dengan ketersediaan gudang dan visibilitas kinerja penjualan.',
    },
    image: '/src/assets/images/about_palapa_collaboration_1797064596002.jpg',
  },
  {
    slug: 'professional-services',
    name: { en: 'Professional Services', id: 'Jasa Profesional' },
    focusModules: ['Project Management', 'CRM', 'Finance & KPI'],
    workflowSummary: {
      en: 'Configured for client engagement tracking, deliverable approvals, billable utilization, and knowledge retention.',
      id: 'Dikonfigurasi untuk pengelolaan proyek klien, persetujuan hasil kerja, utilisasi tim, dan basis pengetahuan.',
    },
    processTailoring: {
      en: 'Replaces disconnected proposal folders and time trackers with structured client delivery pipelines.',
      id: 'Menggantikan folder proposal dan catatan waktu terpisah dengan alur pengiriman layanan terstruktur.',
    },
    image: '/src/assets/images/pillar_business_operations_1797076722518.jpg',
  },
  {
    slug: 'logistics-supply-chain',
    name: { en: 'Logistics & Supply Chain', id: 'Logistik & Rantai Pasok' },
    focusModules: ['Warehouse & Logistics', 'SLA Monitoring', 'BI'],
    workflowSummary: {
      en: 'Configured around dispatch coordination, warehouse movements, vendor SLAs, and compliance documentation.',
      id: 'Dikonfigurasi untuk koordinasi pengiriman, pergerakan gudang, SLA mitra, dan dokumen kepatuhan.',
    },
    processTailoring: {
      en: 'Gives operations supervisors transparent exception queues across inbound, staging, and outbound flows.',
      id: 'Memberikan antrean pengecualian yang jelas bagi pengawas logistik dari barang masuk hingga kirim.',
    },
    image: '/src/assets/images/pillar_logistics_supply_chain_1797076722375.jpg',
  },
  {
    slug: 'corporate-business-services',
    name: { en: 'Corporate & Business Services', id: 'Korporasi & Layanan Bisnis' },
    focusModules: ['IMS & Governance', 'Executive BI', 'Pak BOS Copilot'],
    workflowSummary: {
      en: 'Configured for cross-department executive oversight, policy governance, budget control, and corporate KPIs.',
      id: 'Dikonfigurasi untuk pengawasan eksekutif lintas divisi, tata kelola kebijakan, kontrol anggaran, dan KPI.',
    },
    processTailoring: {
      en: 'Unifies reporting standards and approval hierarchies across subsidiary units and shared service teams.',
      id: 'Menyeragamkan standar pelaporan dan hierarki persetujuan lintas unit bisnis maupun layanan terpusat.',
    },
    image: '/src/assets/images/palapa_hero_ecosystem_1797076720334.jpg',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: { en: 'Discover', id: 'Identifikasi' },
    detail: {
      en: "Understand your company's needs and processes.",
      id: 'Memahami kebutuhan dan alur proses perusahaan Anda.',
    },
  },
  {
    step: '02',
    title: { en: 'Configure', id: 'Konfigurasi' },
    detail: {
      en: 'Select modules, features, users, and permissions.',
      id: 'Memilih modul, fitur, pengguna, dan hak akses.',
    },
  },
  {
    step: '03',
    title: { en: 'Connect', id: 'Hubungkan' },
    detail: {
      en: 'Bring your business activities and information together.',
      id: 'Menyatukan aktivitas bisnis dan informasi dalam satu wadah.',
    },
  },
  {
    step: '04',
    title: { en: 'Improve', id: 'Tingkatkan' },
    detail: {
      en: 'Monitor performance and continuously improve.',
      id: 'Memantau kinerja dan melakukan perbaikan berkelanjutan.',
    },
  },
];

export const SUBSCRIPTION_TIERS: SubscriptionTier[] = [
  {
    id: 'personal',
    name: 'Personal',
    audience: {
      en: 'For individuals and small-scale usage.',
      id: 'Untuk individu dan penggunaan skala kecil.',
    },
    description: {
      en: 'Structured personal workspace to organize core tasks, technical notes, and foundational AI copilot workflows.',
      id: 'Ruang kerja personal terstruktur untuk mengelola tugas inti, catatan, dan fitur kopilot dasar.',
    },
    capacitySummary: {
      en: 'Single workspace · Core active modules',
      id: 'Ruang kerja tunggal · Modul inti aktif',
    },
    ctaLabel: { en: 'Request a Demo', id: 'Minta Demo' },
    ctaInquiry: 'Personal Plan Demo',
    highlights: [
      { en: 'Core workspace & personal task queues', id: 'Ruang kerja inti & antrean tugas personal' },
      { en: 'Document repository & search access', id: 'Penyimpanan & pencarian dokumen' },
      { en: 'Standard Pak BOS copilot assistance', id: 'Akses standar asisten Pak BOS' },
    ],
  },
  {
    id: 'professional',
    name: 'Professional',
    audience: {
      en: 'For growing businesses and teams.',
      id: 'Untuk bisnis berkembang dan tim operasional.',
    },
    description: {
      en: 'Collaborative team environment connecting approvals, project tracking, document control, and operational KPIs.',
      id: 'Lingkungan kolaborasi tim yang menghubungkan persetujuan, proyek, kontrol dokumen, dan KPI.',
    },
    capacitySummary: {
      en: 'Team seats · Configurable operational modules',
      id: 'Kapasitas tim · Modul operasional terkonfigurasi',
    },
    ctaLabel: { en: 'Request a Demo', id: 'Minta Demo' },
    ctaInquiry: 'Professional Plan Demo',
    featured: true,
    highlights: [
      { en: 'Shared team workspaces & role permissions', id: 'Ruang kerja bersama & kontrol peran' },
      { en: 'Workflow approvals, projects & document hub', id: 'Alur persetujuan, proyek & pusat dokumen' },
      { en: 'Department dashboards & Pak BOS summaries', id: 'Dasbor divisi & ringkasan Pak BOS' },
    ],
  },
  {
    id: 'enterprise-medium',
    name: 'Enterprise Medium',
    audience: {
      en: 'For medium-sized organizations with multiple departments.',
      id: 'Untuk organisasi menengah dengan banyak departemen.',
    },
    description: {
      en: 'Cross-department platform alignment uniting governance, operations, commercial pipelines, and management BI.',
      id: 'Penyelarasan platform lintas departemen untuk tata kelola, operasi, komersial, dan BI manajemen.',
    },
    capacitySummary: {
      en: 'Multi-department · Expanded module entitlements',
      id: 'Multi-departemen · Modul lintas fungsi',
    },
    ctaLabel: { en: 'Discuss Your Requirements', id: 'Diskusikan Kebutuhan Anda' },
    ctaInquiry: 'Enterprise Medium Discussion',
    highlights: [
      { en: 'Multi-department access & governance policies', id: 'Akses multi-divisi & kebijakan tata kelola' },
      { en: 'Custom workflow templates & audit trails', id: 'Templat alur kerja khusus & jejak audit' },
      { en: 'Executive BI views & planned API bridges', id: 'Dasbor eksekutif BI & kesiapan integrasi API' },
    ],
  },
  {
    id: 'enterprise-large',
    name: 'Enterprise Large',
    audience: {
      en: 'For complex organizations requiring advanced configuration, security, integration, and infrastructure options.',
      id: 'Untuk organisasi kompleks yang memerlukan konfigurasi lanjut, keamanan, integrasi, dan opsi infrastruktur.',
    },
    description: {
      en: 'Tailored platform deployment, custom system integration planning, tenant isolation governance, and dedicated onboarding.',
      id: 'Konfigurasi platform khusus, perencanaan integrasi sistem, isolasi data tenant, dan pendampingan khusus.',
    },
    capacitySummary: {
      en: 'Custom capacity · Dedicated architecture options',
      id: 'Kapasitas khusus · Opsi arsitektur terdedikasi',
    },
    ctaLabel: { en: 'Contact Sales', id: 'Hubungi Tim Penjualan' },
    ctaInquiry: 'Enterprise Large Sales Inquiry',
    highlights: [
      { en: 'Tenant data isolation & advanced RBAC rules', id: 'Isolasi data tenant & aturan RBAC lanjutan' },
      { en: 'Enterprise API & legacy ERP integration scoping', id: 'Ruang lingkup integrasi API & ERP korporasi' },
      { en: 'Cloud or dedicated deployment architecture options', id: 'Opsi penerapan cloud maupun infrastruktur khusus' },
    ],
  },
];

export const SECURITY_CAPABILITIES = [
  {
    title: { en: 'Role-Based Access Control', id: 'Kontrol Akses Berbasis Peran' },
    status: { en: 'Active Architecture', id: 'Arsitektur Aktif' },
    detail: {
      en: 'Assign permissions per organization, department, and module so users see only what they are authorized to access.',
      id: 'Atur izin akses per organisasi, divisi, dan modul agar pengguna hanya melihat data sesuai wewenang.',
    },
  },
  {
    title: { en: 'Tenant Data Isolation', id: 'Isolasi Data Tenant' },
    status: { en: 'Active Architecture', id: 'Arsitektur Aktif' },
    detail: {
      en: 'Workspace records, uploaded documents, and Pak BOS query contexts are scoped strictly to each customer workspace.',
      id: 'Catatan kerja, dokumen, dan konteks Pak BOS dibatasi secara ketat per ruang kerja pelanggan.',
    },
  },
  {
    title: { en: 'Audit Trail', id: 'Jejak Audit (Audit Trail)' },
    status: { en: 'Active & Expanding', id: 'Aktif & Berkembang' },
    detail: {
      en: 'Approval checkpoints, document revisions, and operational actions are designed for transparent reviewability.',
      id: 'Titik persetujuan, revisi dokumen, dan tindakan operasional tercatat untuk kemudahan peninjauan.',
    },
  },
  {
    title: { en: 'Secure Document Management', id: 'Manajemen Dokumen Aman' },
    status: { en: 'Active Architecture', id: 'Arsitektur Aktif' },
    detail: {
      en: 'Structured ingestion and workspace-scoped storage keep internal SOPs, manuals, and business records organized.',
      id: 'Pengelolaan dan penyimpanan terstruktur per ruang kerja menjaga SOP dan arsip internal tetap tertata.',
    },
  },
  {
    title: { en: 'API Integration', id: 'Integrasi API' },
    status: { en: 'Configurable / Planned', id: 'Dapat Dikonfigurasi / Terencana' },
    detail: {
      en: 'Service-oriented REST endpoints structured to connect external ERP, accounting, and operational data sources.',
      id: 'Endpoint REST berorientasi layanan untuk terhubung dengan ERP, akuntansi, dan sistem eksternal.',
    },
  },
  {
    title: { en: 'Enterprise Deployment Options', id: 'Opsi Penerapan Enterprise' },
    status: { en: 'Advisory & Custom', id: 'Konsultasi & Kustom' },
    detail: {
      en: 'Cloud-hosted SaaS workspace ready today, with dedicated cloud project isolation available for enterprise plans.',
      id: 'Tersedia sebagai layanan cloud hari ini, dengan opsi isolasi proyek cloud khusus untuk korporasi.',
    },
  },
];

export const FAQ_ITEMS: FaqEntry[] = [
  {
    question: { en: '1. What is PALAPA BOS?', id: '1. Apa itu PALAPA BOS?' },
    answer: {
      en: 'PALAPA BOS is an All-in-One Intelligent Business Operating System designed to connect business functions, workflows, documents, operational tracking, and business intelligence inside one configurable platform.',
      id: 'PALAPA BOS adalah Sistem Operasi Bisnis Cerdas terpadu untuk menghubungkan fungsi bisnis, alur kerja, dokumen, pemantauan operasi, dan intelijen bisnis dalam satu platform.',
    },
  },
  {
    question: { en: '2. Is PALAPA BOS an ERP system?', id: '2. Apakah PALAPA BOS merupakan sistem ERP?' },
    answer: {
      en: 'PALAPA BOS goes beyond traditional rigid ERPs by uniting operational workflows, governance, projects, analytics, and an AI Business Copilot (Pak BOS) in a modular architecture—and it can complement or bridge existing accounting and ERP systems.',
      id: 'PALAPA BOS melampaui ERP kaku dengan memadukan alur kerja operasional, tata kelola, proyek, analitik, serta Pak BOS dalam arsitektur modular yang juga dapat menjembatani ERP yang sudah ada.',
    },
  },
  {
    question: { en: '3. Can we activate only the modules we need?', id: '3. Bisakah kami mengaktifkan modul yang dibutuhkan saja?' },
    answer: {
      en: 'Yes. PALAPA BOS uses a modular architecture where customers activate business function modules aligned with their immediate priorities and subscription level, then expand when ready.',
      id: 'Ya. Arsitektur modular PALAPA BOS memungkinkan perusahaan mengaktifkan fungsi bisnis yang paling dibutuhkan saat ini dan menambah modul seiring pertumbuhan.',
    },
  },
  {
    question: { en: '4. Can PALAPA BOS be customized for our company?', id: '4. Apakah PALAPA BOS dapat disesuaikan untuk perusahaan kami?' },
    answer: {
      en: 'Yes. Workflows, approval chains, user permissions, document structures, and KPI views can be configured to match your organization structure and operating procedures.',
      id: 'Ya. Alur persetujuan, struktur peran pengguna, tata kelola dokumen, dan tampilan KPI dapat dikonfigurasi agar selaras dengan SOP perusahaan Anda.',
    },
  },
  {
    question: { en: '5. Can different departments use the same platform?', id: '5. Dapatkah beberapa departemen bekerja di platform yang sama?' },
    answer: {
      en: 'Yes. Operations, management, project teams, procurement, finance, and governance groups collaborate in shared workspaces governed by role-based access controls.',
      id: 'Ya. Tim operasional, manajemen, proyek, pengadaan, keuangan, dan tata kelola berkolaborasi di ruang kerja bersama yang diatur oleh kontrol akses berbasis peran.',
    },
  },
  {
    question: { en: '6. Does PALAPA BOS support multiple industries?', id: '6. Apakah PALAPA BOS mendukung berbagai jenis industri?' },
    answer: {
      en: 'Yes. Because modules and workflows are configurable, PALAPA BOS adapts across Manufacturing & Industrial, Engineering & Construction, Trading & Distribution, Professional Services, Logistics & Supply Chain, and Corporate Services.',
      id: 'Ya. Berkat sifatnya yang modular, PALAPA BOS dapat dikonfigurasi untuk Manufaktur, Rekayasa & Konstruksi, Perdagangan & Distribusi, Jasa Profesional, Logistik, serta Korporasi.',
    },
  },
  {
    question: { en: '7. What is Pak BOS?', id: '7. Siapa dan apa itu Pak BOS?' },
    answer: {
      en: 'Pak BOS is your intelligent Business Copilot inside PALAPA BOS. He helps authorized users ask questions, locate company knowledge, analyze trends, summarize reports, and prepare workflow actions under human oversight.',
      id: 'Pak BOS adalah kopilot bisnis cerdas di dalam PALAPA BOS yang membantu pengguna terotorisasi bertanya, mencari dokumen, menganalisis tren, merangkum laporan, dan menyiapkan tugas di bawah kendali manusia.',
    },
  },
  {
    question: {
      en: '8. Can PALAPA BOS integrate with existing business systems?',
      id: '8. Bisakah PALAPA BOS terintegrasi dengan sistem bisnis yang sudah ada?',
    },
    answer: {
      en: 'Yes. Integration bridges and REST API connectivity are designed into the platform architecture so existing ERP, accounting, or operational databases can exchange structured data.',
      id: 'Ya. Arsitektur PALAPA BOS dirancang dengan konektivitas API untuk menghubungkan sistem ERP, akuntansi, maupun basis data operasional yang telah berjalan.',
    },
  },
  {
    question: { en: '9. Is PALAPA BOS available as a cloud service?', id: '9. Apakah PALAPA BOS tersedia sebagai layanan cloud?' },
    answer: {
      en: 'Yes. PALAPA BOS is accessible via modern web browsers as a cloud SaaS platform, with dedicated infrastructure and enterprise deployment options discussed during Enterprise scoping.',
      id: 'Ya. PALAPA BOS dapat diakses langsung melalui browser sebagai platform SaaS cloud, serta menyediakan opsi infrastruktur khusus bagi pelanggan Enterprise.',
    },
  },
  {
    question: {
      en: '10. How can we request a product demonstration?',
      id: '10. Bagaimana cara meminta demonstrasi produk?',
    },
    answer: {
      en: 'Click "Request a Demo" anywhere on the site to submit your company context and modules of interest through our Contact form. Our team will schedule a tailored walkthrough.',
      id: 'Klik tombol "Request a Demo" untuk mengirimkan informasi perusahaan dan modul pilihan Anda melalui halaman Kontak agar tim kami dapat menjadwalkan sesi demo.',
    },
  },
];
