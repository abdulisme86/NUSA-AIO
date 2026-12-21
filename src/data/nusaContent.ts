export interface BilingualText {
  en: string;
  id: string;
}

export interface AppModuleItem {
  code: string;
  id: string;
  path: string;
  name: BilingualText;
  summary: BilingualText;
  details: BilingualText;
  status: 'Active' | 'In Progress' | 'Planned';
  features: BilingualText[];
}

export interface AiAssistantCategory {
  id: string;
  name: BilingualText;
  focus: BilingualText;
  examplePrompt: BilingualText;
  sampleReply: BilingualText;
  samplePoints: { en: string[]; id: string[] };
  permissionScope: BilingualText;
}

export interface RoadmapPhase {
  phase: string;
  title: BilingualText;
  status: 'Active' | 'In Progress' | 'Planned';
  objective: BilingualText;
  items: BilingualText[];
}

export interface SecurityControl {
  title: BilingualText;
  detail: BilingualText;
  layer: BilingualText;
}

export interface FaqEntry {
  question: BilingualText;
  answer: BilingualText;
}

export const NUSA_HERO = {
  eyebrow: {
    en: 'NUSA · Powered by Palapa · PT. PALAPA NUSATECH ASIA',
    id: 'NUSA · Powered by Palapa · PT. PALAPA NUSATECH ASIA',
  },
  headline: {
    en: 'Uniting Nusantara. Connecting Asia.',
    id: 'Menyatukan Nusantara. Menghubungkan Asia.',
  },
  lead: {
    en: 'NUSA is an Indonesian technology company building one integrated digital business ecosystem for operations, projects, teams, documents, analytics, and AI-assisted execution.',
    id: 'NUSA adalah perusahaan teknologi Indonesia yang membangun satu ekosistem bisnis digital terpadu untuk operasional, proyek, tim, dokumen, analitik, dan eksekusi berbantuan AI.',
  },
  primaryCta: { en: 'Open NUSA Platform', id: 'Buka Platform NUSA' },
  secondaryCta: { en: 'Explore Capabilities', id: 'Lihat Kapabilitas' },
  originNote: {
    en: 'Born in Indonesia. Built for Asia.',
    id: 'Lahir di Indonesia. Dibangun untuk Asia.',
  },
};

export const NUSA_VISION_MISSION = {
  vision: {
    en: 'To become an innovative Indonesian technology company connecting people, businesses, information, and technology across Asia.',
    id: 'Menjadi perusahaan teknologi inovatif asal Indonesia yang menghubungkan manusia, bisnis, informasi, dan teknologi di seluruh Asia.',
  },
  philosophy: {
    en: 'From the Legacy of Palapa to the Future of Asia.',
    id: 'Dari Warisan Palapa Menuju Masa Depan Asia.',
  },
  missions: [
    {
      code: '01',
      text: {
        en: 'Develop intelligent and integrated digital technologies.',
        id: 'Mengembangkan teknologi digital yang cerdas dan terintegrasi.',
      },
    },
    {
      code: '02',
      text: {
        en: 'Simplify business operations through connected systems.',
        id: 'Menyederhanakan operasional bisnis melalui sistem yang saling terhubung.',
      },
    },
    {
      code: '03',
      text: {
        en: 'Combine human expertise with artificial intelligence.',
        id: 'Memadukan keahlian manusia dengan kecerdasan buatan yang terarah.',
      },
    },
    {
      code: '04',
      text: {
        en: 'Build scalable technology products and digital services.',
        id: 'Membangun produk teknologi dan layanan digital yang dapat diskalakan.',
      },
    },
    {
      code: '05',
      text: {
        en: 'Enable businesses to improve productivity and decision-making.',
        id: 'Membantu bisnis meningkatkan produktivitas dan kualitas pengambilan keputusan.',
      },
    },
    {
      code: '06',
      text: {
        en: 'Establish strategic technology partnerships.',
        id: 'Membangun kemitraan teknologi strategis lintas industri.',
      },
    },
    {
      code: '07',
      text: {
        en: 'Expand Indonesian technology capabilities into regional markets.',
        id: 'Memperluas kapabilitas teknologi Indonesia ke pasar regional Asia.',
      },
    },
  ],
  principles: [
    {
      title: { en: 'Innovation Through Technology', id: 'Inovasi Melalui Teknologi' },
      detail: {
        en: 'Applied digital engineering solving concrete operational problems rather than novelty for its own sake.',
        id: 'Rekayasa digital terapan yang menjawab kebutuhan bisnis nyata secara berkelanjutan.',
      },
    },
    {
      title: { en: 'Connectivity Without Boundaries', id: 'Konektivitas Tanpa Sekat' },
      detail: {
        en: 'Linking teams, records, partner organizations, and systems across Indonesia and Asia.',
        id: 'Menghubungkan tim, informasi, mitra, dan sistem lintas unit di Indonesia dan Asia.',
      },
    },
    {
      title: { en: 'Human Intelligence Enhanced by AI', id: 'Kecerdasan Manusia Diperkuat AI' },
      detail: {
        en: 'AI accelerates research, synthesis, and routine execution while people hold accountability and approvals.',
        id: 'AI mempercepat riset, analisis, dan tugas rutin dengan manusia sebagai pengambil keputusan akhir.',
      },
    },
    {
      title: { en: 'Integration Over Fragmentation', id: 'Integrasi Mengatasi Fragmentasi' },
      detail: {
        en: 'One unified application and shared data foundation instead of isolated tools that duplicate effort.',
        id: 'Satu aplikasi terpadu dan basis data bersama menggantikan alat terpisah yang tumpang tindih.',
      },
    },
    {
      title: { en: 'Security and Trust by Design', id: 'Keamanan & Kepercayaan Sejak Awal' },
      detail: {
        en: 'Least-privilege access controls, data isolation, audit logs, and explicit AI boundaries built in from day one.',
        id: 'Hak akses terkendali, isolasi data, catatan audit, dan batasan AI diterapkan sejak arsitektur awal.',
      },
    },
    {
      title: { en: 'Sustainable and Scalable Growth', id: 'Pertumbuhan Berkelanjutan & Terukur' },
      detail: {
        en: 'Start lean with measurable operational value, then expand capabilities cleanly across teams and regions.',
        id: 'Mulai ramping dengan manfaat nyata, lalu perluas kapabilitas secara bertahap ke skala regional.',
      },
    },
  ],
};

// The exact 10 customer-facing application navigation areas (ZERO internal labels!)
export const UNIFIED_APP_MODULES: AppModuleItem[] = [
  {
    code: '01',
    id: 'dashboard',
    path: '/app',
    name: { en: 'Dashboard', id: 'Dasbor' },
    summary: {
      en: 'Centralized view of active tasks, operational notices, projects, and recent documents.',
      id: 'Ringkasan terpusat atas tugas aktif, pembaruan operasional, proyek, dan dokumen terbaru.',
    },
    details: {
      en: 'Every user lands on a role-aware executive or operational overview showing priorities requiring attention right now.',
      id: 'Setiap pengguna melihat ringkasan sesuai perannya untuk segera meninjau prioritas yang membutuhkan tindakan.',
    },
    status: 'Active',
    features: [
      { en: 'Role-based priorities', id: 'Prioritas berbasis peran' },
      { en: 'Open task tracking', id: 'Pemantauan tugas aktif' },
      { en: 'Unified alerts & search', id: 'Peringatan & pencarian terpadu' },
    ],
  },
  {
    code: '02',
    id: 'company',
    path: '/app/company',
    name: { en: 'Company', id: 'Perusahaan' },
    summary: {
      en: 'Corporate identity, organizational structure, policies, governance, and strategic plans.',
      id: 'Identitas korporat, struktur organisasi, kebijakan, tata kelola, dan perencanaan strategis.',
    },
    details: {
      en: 'Maintain clear organizational accountability, shared corporate policies, and leadership reporting in one governed place.',
      id: 'Kelola akuntabilitas organisasi, kebijakan perusahaan, dan laporan pimpinan dalam satu tempat terstruktur.',
    },
    status: 'Active',
    features: [
      { en: 'Organization profile & units', id: 'Profil & unit organisasi' },
      { en: 'Corporate policies & standards', id: 'Kebijakan & standar perusahaan' },
      { en: 'Strategic milestones', id: 'Sasaran & tonggak strategis' },
    ],
  },
  {
    code: '03',
    id: 'operations',
    path: '/app/operations',
    name: { en: 'Business Operations', id: 'Operasional Bisnis' },
    summary: {
      en: 'Coordinate daily tasks, approvals, service execution, assets, and operational exceptions.',
      id: 'Koordinasikan tugas harian, persetujuan, eksekusi layanan, aset, dan penanganan pengecualian.',
    },
    details: {
      en: 'Standardize repeatable activities across departments with transparent status tracking, SLAs, and human sign-off gates.',
      id: 'Standarisasi aktivitas rutin lintas departemen dengan pelacakan status, SLA, dan persetujuan terukur.',
    },
    status: 'Active',
    features: [
      { en: 'Tasks & approval queues', id: 'Antrean tugas & persetujuan' },
      { en: 'Operational monitoring', id: 'Pemantauan operasional' },
      { en: 'Asset & exception logs', id: 'Catatan aset & pengecualian' },
    ],
  },
  {
    code: '04',
    id: 'projects',
    path: '/app/projects',
    name: { en: 'Projects', id: 'Proyek' },
    summary: {
      en: 'Plan initiatives, milestones, deliverables, timelines, and cross-team coordination.',
      id: 'Rencanakan inisiatif, tahapan proyek, hasil kerja, jadwal, dan koordinasi lintas tim.',
    },
    details: {
      en: 'Link project deliverables directly with responsible team members, uploaded references, and executive progress summaries.',
      id: 'Tautkan hasil proyek langsung ke penanggung jawab, dokumen referensi, dan ringkasan progres pimpinan.',
    },
    status: 'Active',
    features: [
      { en: 'Initiative & milestone tracking', id: 'Pelacakan inisiatif & milestone' },
      { en: 'Cross-functional ownership', id: 'Penanggung jawab lintas tim' },
      { en: 'Progress & deliverable reviews', id: 'Tinjauan progres & hasil kerja' },
    ],
  },
  {
    code: '05',
    id: 'people',
    path: '/app/people',
    name: { en: 'People & Teams', id: 'Tim & Organisasi' },
    summary: {
      en: 'Manage internal teams, external consultants, partner access, roles, and invitations.',
      id: 'Kelola tim internal, konsultan eksternal, akses mitra, peran, dan undangan pengguna.',
    },
    details: {
      en: 'Assign exact permissions per organization member and clearly separate internal staff, partners, and authorized AI assistants.',
      id: 'Tetapkan izin akses per anggota organisasi dan pisahkan peran staf internal, mitra, serta asisten AI secara jelas.',
    },
    status: 'Active',
    features: [
      { en: 'Member directory & roles', id: 'Direktori anggota & peran' },
      { en: 'Invitation & access control', id: 'Undangan & kontrol akses' },
      { en: 'Partner & consultant scoping', id: 'Batasan akses mitra & konsultan' },
    ],
  },
  {
    code: '06',
    id: 'ai-assistants',
    path: '/app/ai-assistants',
    name: { en: 'AI Assistants', id: 'Asisten AI' },
    summary: {
      en: 'Specialized AI assistants powered by Palapa supporting research, analysis, drafting, and execution.',
      id: 'Asisten AI spesialis berbasis Palapa untuk riset, analisis, penyusunan dokumen, dan dukungan operasional.',
    },
    details: {
      en: 'Every assistant operates with defined responsibilities, organization-scoped knowledge, and human approval requirements.',
      id: 'Setiap asisten bekerja dengan tanggung jawab jelas, konteks data terbatas per organisasi, dan pengawasan manusia.',
    },
    status: 'Active',
    features: [
      { en: 'Role-specific assistant catalog', id: 'Katalog asisten sesuai peran' },
      { en: 'Company document grounding', id: 'Berbasis dokumen resmi organisasi' },
      { en: 'Human approval checkpoints', id: 'Pemeriksaan persetujuan manusia' },
    ],
  },
  {
    code: '07',
    id: 'documents',
    path: '/app/documents',
    name: { en: 'Documents', id: 'Dokumen' },
    summary: {
      en: 'Centralized repository for SOPs, contracts, technical references, policies, and reports.',
      id: 'Penyimpanan terpusat untuk SOP, kontrak, referensi teknis, kebijakan, dan laporan perusahaan.',
    },
    details: {
      en: 'Organize, upload, search, and index documents so both teams and authorized AI assistants retrieve accurate references.',
      id: 'Unggah, cari, dan indeks dokumen agar tim maupun asisten AI selalu merujuk pada informasi resmi terbaru.',
    },
    status: 'Active',
    features: [
      { en: 'Upload & structured indexing', id: 'Unggah & pengindeksan terstruktur' },
      { en: 'Version & category records', id: 'Catatan kategori & versi dokumen' },
      { en: 'Permission-scoped retrieval', id: 'Akses pencarian sesuai izin' },
    ],
  },
  {
    code: '08',
    id: 'analytics',
    path: '/app/analytics',
    name: { en: 'Analytics', id: 'Analitik' },
    summary: {
      en: 'Executive reports, performance tracking, operational summaries, and trend visibility.',
      id: 'Laporan eksekutif, pemantauan kinerja, ringkasan operasional, dan visibilitas tren bisnis.',
    },
    details: {
      en: 'Generate transparent operational reports drawn from active project, document, and activity data with clear source context.',
      id: 'Susun laporan operasional transparan dari data proyek, dokumen, dan aktivitas aktual perusahaan.',
    },
    status: 'In Progress',
    features: [
      { en: 'Executive reporting snapshots', id: 'Ringkasan laporan eksekutif' },
      { en: 'Activity & SLA visibility', id: 'Visibilitas aktivitas & SLA' },
      { en: 'Cross-team trend tracking', id: 'Pelacakan tren lintas departemen' },
    ],
  },
  {
    code: '09',
    id: 'integrations',
    path: '/app/integrations',
    name: { en: 'Integrations', id: 'Integrasi' },
    summary: {
      en: 'REST API readiness, webhooks, data connectors, and external application bridges.',
      id: 'Kesiapan REST API, webhook, konektor data, dan integrasi ke aplikasi bisnis eksternal.',
    },
    details: {
      en: 'Connect accounting, ERP, messaging, and operational data sources cleanly through defined API contracts powered by Palapa.',
      id: 'Hubungkan sistem akuntansi, ERP, komunikasi, dan sumber data operasional melalui kontrak API yang terstruktur.',
    },
    status: 'In Progress',
    features: [
      { en: 'API & webhook gateway', id: 'Gerbang API & webhook' },
      { en: 'Structured data exchange', id: 'Pertukaran data terstruktur' },
      { en: 'ERP & service connectors', id: 'Konektor ERP & layanan eksternal' },
    ],
  },
  {
    code: '10',
    id: 'settings',
    path: '/app/settings',
    name: { en: 'Settings', id: 'Pengaturan' },
    summary: {
      en: 'Organization profile, authentication security, session controls, usage, and preferences.',
      id: 'Profil organisasi, keamanan autentikasi, kontrol sesi, penggunaan, dan preferensi sistem.',
    },
    details: {
      en: 'Manage multi-organization parameters, notification settings, billing transparency, and security audit visibility.',
      id: 'Atur parameter multi-organisasi, preferensi notifikasi, transparansi penggunaan, dan visibilitas keamanan.',
    },
    status: 'Active',
    features: [
      { en: 'Account & session controls', id: 'Kontrol akun & sesi aktif' },
      { en: 'Usage & subscription view', id: 'Ringkasan penggunaan & langganan' },
      { en: 'Audit & privacy preferences', id: 'Preferensi audit & privasi' },
    ],
  },
];

export const PALAPA_INTELLIGENCE_LAYER = [
  {
    title: { en: 'AI Model Integration', id: 'Integrasi Model AI' },
    detail: {
      en: 'Connects enterprise-grade language and reasoning models behind a single governed service layer.',
      id: 'Menghubungkan model bahasa dan penalaran di balik satu lapisan layanan yang terkelola.',
    },
  },
  {
    title: { en: 'Knowledge Retrieval', id: 'Pencarian Pengetahuan' },
    detail: {
      en: 'Indexes authorized company documents, SOPs, and notes for accurate source-grounded answers.',
      id: 'Mengindeks dokumen resmi, SOP, dan catatan internal untuk jawaban yang akurat dan terlacak.',
    },
  },
  {
    title: { en: 'Contextual Reasoning', id: 'Penalaran Kontekstual' },
    detail: {
      en: 'Interprets requests alongside active projects, user roles, and organizational boundaries.',
      id: 'Memahami pertanyaan sesuai konteks proyek aktif, peran pengguna, dan batasan organisasi.',
    },
  },
  {
    title: { en: 'Data Intelligence', id: 'Intelijen Data' },
    detail: {
      en: 'Structures operational metrics and document records into clear executive briefings.',
      id: 'Mengolah metrik operasional dan arsip dokumen menjadi ringkasan eksekutif yang mudah dipahami.',
    },
  },
  {
    title: { en: 'Intelligent Automation', id: 'Otomasi Cerdas' },
    detail: {
      en: 'Coordinates repetitive drafting, routing, and research tasks while escalating key decisions to people.',
      id: 'Membantu penyusunan draf, distribusi tugas, dan riset berulang dengan eskalasi keputusan ke manusia.',
    },
  },
  {
    title: { en: 'System Integration', id: 'Integrasi Sistem' },
    detail: {
      en: 'Exposes clean APIs and event bridges connecting NUSA smoothly with existing business software.',
      id: 'Menyediakan API dan penghubung data yang rapi untuk terhubung dengan sistem bisnis yang ada.',
    },
  },
];

export const AI_ASSISTANT_CATEGORIES: AiAssistantCategory[] = [
  {
    id: 'executive',
    name: { en: 'AI Executive Assistant', id: 'Asisten AI Eksekutif' },
    focus: {
      en: 'Briefing preparation, decision digests, and priority tracking for leadership.',
      id: 'Menyiapkan ringkasan rapat, rangkuman keputusan, dan pemantauan prioritas pimpinan.',
    },
    examplePrompt: {
      en: 'Prepare a concise weekly briefing summarizing active company projects and items needing director sign-off.',
      id: 'Susun ringkasan mingguan singkat atas proyek aktif dan agenda yang membutuhkan persetujuan direksi.',
    },
    sampleReply: {
      en: 'Here is a structured weekly briefing built strictly from records authorized for Executive Management.',
      id: 'Berikut ringkasan mingguan terstruktur berdasarkan data yang dapat diakses oleh manajemen eksekutif.',
    },
    samplePoints: {
      en: [
        'Projects: 3 active initiatives reviewed with updated milestone dates',
        'Pending approvals: Vendor onboarding policy awaits director sign-off',
        'Recommended agenda: Confirm Q1 partnership expansion priorities',
      ],
      id: [
        'Proyek: 3 inisiatif aktif telah diperbarui jadwal pencapaiannya',
        'Persetujuan tertunda: Kebijakan onboarding mitra menunggu tanda tangan direksi',
        'Agenda utama: Konfirmasi prioritas kemitraan kuartal berikutnya',
      ],
    },
    permissionScope: { en: 'Executive summary scope · Human sign-off required', id: 'Cakupan ringkasan eksekutif · Wajib persetujuan manusia' },
  },
  {
    id: 'analyst',
    name: { en: 'AI Business Analyst', id: 'Analis Bisnis AI' },
    focus: {
      en: 'Cross-department performance reviews, variance summaries, and structured insights.',
      id: 'Tinjauan kinerja lintas departemen, ringkasan deviasi, dan wawasan terstruktur.',
    },
    examplePrompt: {
      en: 'Highlight recurring operational bottlenecks from our uploaded monthly review notes.',
      id: 'Tunjukkan hambatan operasional yang berulang berdasarkan catatan evaluasi bulanan kami.',
    },
    sampleReply: {
      en: 'Reviewing your uploaded operational documents surfaces three recurring handover delays.',
      id: 'Berdasarkan dokumen evaluasi yang diunggah, terdapat tiga titik keterlambatan yang berulang.',
    },
    samplePoints: {
      en: [
        'Document revision cycles average 2 extra review rounds without clear owners',
        'Procurement sign-offs pause when vendor technical specs are missing',
        'Suggested next step: Link mandatory checklist templates prior to submission',
      ],
      id: [
        'Siklus revisi dokumen mengalami rata-rata 2 putaran tambahan tanpa pemilik jelas',
        'Persetujuan pengadaan tertahan bila spesifikasi teknis vendor belum lengkap',
        'Langkah saran: Wajibkan templat daftar periksa sebelum pengajuan dikirim',
      ],
    },
    permissionScope: { en: 'Read-only analytics scope · Source citations linked', id: 'Cakupan baca analitik · Sumber dokumen tertaut' },
  },
  {
    id: 'research',
    name: { en: 'AI Research & Market Intelligence', id: 'Agen Riset & Intelijen Pasar AI' },
    focus: {
      en: 'Competitor scans, sector trends, regulatory notes, and regional Asia market briefs.',
      id: 'Analisis tren sektor, catatan regulasi, dan ringkasan peluang pasar regional Asia.',
    },
    examplePrompt: {
      en: 'Draft a market entry comparison brief covering Indonesia, Singapore, and Vietnam tech partners.',
      id: 'Susun perbandingan ringkas ekosistem mitra teknologi di Indonesia, Singapura, dan Vietnam.',
    },
    sampleReply: {
      en: 'Structured regional comparison draft created for Business Development review.',
      id: 'Draf perbandingan regional telah disiapkan untuk ditinjau oleh tim pengembangan bisnis.',
    },
    samplePoints: {
      en: [
        'Indonesia: Rapid digital operations adoption across SMEs and industrial groups',
        'Singapore: Strong regional HQ and enterprise compliance standards',
        'Vietnam: Expanding manufacturing and engineering partner ecosystem',
      ],
      id: [
        'Indonesia: Adopsi digitalisasi operasional tinggi di sektor UKM dan industri',
        'Singapura: Pusat regional kuat dengan standar kepatuhan korporasi tinggi',
        'Vietnam: Ekosistem mitra manufaktur dan rekayasa berkembang pesat',
      ],
    },
    permissionScope: { en: 'Research draft only · Zero external messages sent', id: 'Hanya draf riset · Tidak mengirim komunikasi keluar' },
  },
  {
    id: 'operations',
    name: { en: 'AI Operations & Project Coordinator', id: 'Koordinator Operasional & Proyek AI' },
    focus: {
      en: 'Milestone reminders, exception summaries, task structuring, and SOP lookups.',
      id: 'Pengingat milestone, ringkasan kendala, penataan tugas, dan pencarian SOP resmi.',
    },
    examplePrompt: {
      en: 'Find the approved onboarding checklist SOP and turn Section 3 into team tasks.',
      id: 'Temukan SOP daftar periksa onboarding resmi dan ubah Bagian 3 menjadi daftar tugas tim.',
    },
    sampleReply: {
      en: 'Located the relevant SOP in your Documents library and drafted 4 reviewable task items.',
      id: 'SOP terkait ditemukan di pustaka Dokumen dan disusun menjadi 4 draf tugas untuk ditinjau.',
    },
    samplePoints: {
      en: [
        'Draft task 1: Verify organization role and access tier assignment',
        'Draft task 2: Upload required policies to Company Documents',
        'Ready for manager confirmation before assigning to team members',
      ],
      id: [
        'Draf tugas 1: Verifikasi peran organisasi dan tingkat izin akses',
        'Draf tugas 2: Unggah kebijakan wajib ke pustaka Dokumen Perusahaan',
        'Menunggu konfirmasi manajer sebelum ditugaskan ke anggota tim',
      ],
    },
    permissionScope: { en: 'Draft creation only · Confirmation required to assign', id: 'Hanya draf tugas · Perlu konfirmasi sebelum ditugaskan' },
  },
];

export const FULL_AI_ASSISTANT_ROSTER: { en: string; id: string }[] = [
  { en: 'AI Executive Assistant', id: 'Asisten AI Eksekutif' },
  { en: 'AI Business Analyst', id: 'Analis Bisnis AI' },
  { en: 'AI Research Agent', id: 'Agen Riset AI' },
  { en: 'AI Market Intelligence Agent', id: 'Agen Intelijen Pasar AI' },
  { en: 'AI Marketing Assistant', id: 'Asisten AI Pemasaran' },
  { en: 'AI Sales Assistant', id: 'Asisten AI Penjualan' },
  { en: 'AI Finance Assistant', id: 'Asisten AI Keuangan' },
  { en: 'AI Operations Assistant', id: 'Asisten AI Operasional' },
  { en: 'AI Project Coordinator', id: 'Koordinator Proyek AI' },
  { en: 'AI Customer Support Agent', id: 'Agen Dukungan Pelanggan AI' },
  { en: 'AI Technology Assistant', id: 'Asisten AI Teknologi' },
];

export const SECURITY_CONTROLS: SecurityControl[] = [
  {
    title: { en: 'Role-Based Access Control', id: 'Kontrol Akses Berbasis Peran' },
    detail: {
      en: 'Granular least-privilege rules across owners, executives, managers, staff, partners, and AI assistants.',
      id: 'Izin akses paling minimal untuk pemilik, eksekutif, manajer, staf, mitra, dan asisten AI.',
    },
    layer: { en: 'Identity & Access', id: 'Identitas & Akses' },
  },
  {
    title: { en: 'Multi-Organization Isolation', id: 'Isolasi Data Multi-Organisasi' },
    detail: {
      en: 'Every document, task, project, and assistant conversation is scoped strictly to the authorized organization.',
      id: 'Setiap dokumen, tugas, proyek, dan percakapan asisten dibatasi ketat per organisasi resmi.',
    },
    layer: { en: 'Data Boundary', id: 'Batasan Data' },
  },
  {
    title: { en: 'AI Permission Boundaries', id: 'Batasan Izin Asisten AI' },
    detail: {
      en: 'AI assistants never hold unrestricted access to external systems or unapproved company records.',
      id: 'Asisten AI tidak pernah memperoleh akses tanpa batas ke sistem eksternal atau data terlarang.',
    },
    layer: { en: 'Human-AI Governance', id: 'Tata Kelola Manusia-AI' },
  },
  {
    title: { en: 'Human Approval Gates', id: 'Persetujuan Manusia Wajib' },
    detail: {
      en: 'Critical operational commitments, policy changes, and external communications require human authorization.',
      id: 'Komitmen bisnis penting, perubahan kebijakan, dan komunikasi eksternal wajib disetujui manusia.',
    },
    layer: { en: 'Decision Control', id: 'Kendali Keputusan' },
  },
  {
    title: { en: 'Audit Trails & Session Logs', id: 'Jejak Audit & Log Sesi' },
    detail: {
      en: 'Track key actions, document updates, member invitations, and assistant queries for full accountability.',
      id: 'Lacak tindakan utama, pembaruan dokumen, undangan anggota, dan riwayat asisten secara transparan.',
    },
    layer: { en: 'Accountability', id: 'Akuntabilitas' },
  },
  {
    title: { en: 'Encrypted Cloud Infrastructure', id: 'Infrastruktur Cloud Terenkripsi' },
    detail: {
      en: 'Authenticated access over HTTPS, protected relational database storage, and structured backup readiness.',
      id: 'Akses terautentikasi via HTTPS, basis data relasional terlindungi, dan kesiapan pencadangan data.',
    },
    layer: { en: 'Platform Security', id: 'Keamanan Platform' },
  },
];

export const DEVELOPMENT_ROADMAP: RoadmapPhase[] = [
  {
    phase: 'Phase 1',
    title: { en: 'Digital Foundation', id: 'Fondasi Digital' },
    status: 'Active',
    objective: {
      en: 'Establish a unified, secure digital foundation for NUSA operations.',
      id: 'Membangun fondasi digital yang terpadu dan aman bagi operasional NUSA.',
    },
    items: [
      { en: 'Corporate identity & unified application', id: 'Identitas korporat & aplikasi terpadu' },
      { en: 'Authentication & role-based access', id: 'Autentikasi & akses berbasis peran' },
      { en: 'Central dashboard & core database', id: 'Dasbor terpusat & basis data inti' },
      { en: 'Document repository & initial AI assistant', id: 'Pustaka dokumen & asisten AI awal' },
    ],
  },
  {
    phase: 'Phase 2',
    title: { en: 'Business Operations', id: 'Operasional Bisnis' },
    status: 'Active',
    objective: {
      en: 'Enable teams to manage real daily business activities in one connected system.',
      id: 'Memungkinkan tim mengelola aktivitas bisnis harian dalam satu sistem terhubung.',
    },
    items: [
      { en: 'Organization & team management', id: 'Manajemen organisasi & tim' },
      { en: 'Tasks, projects & approvals', id: 'Tugas, proyek & alur persetujuan' },
      { en: 'Collaborative documents & policies', id: 'Kolaborasi dokumen & kebijakan' },
      { en: 'Operational reporting summaries', id: 'Ringkasan pelaporan operasional' },
    ],
  },
  {
    phase: 'Phase 3',
    title: { en: 'AI-Assisted Operations', id: 'Operasional Berbantuan AI' },
    status: 'In Progress',
    objective: {
      en: 'Boost operational productivity through controlled, role-scoped AI assistants.',
      id: 'Meningkatkan produktivitas melalui asisten AI yang terkendali sesuai peran.',
    },
    items: [
      { en: 'Specialized AI assistant registry', id: 'Registri asisten AI spesialis' },
      { en: 'Permission boundaries & oversight', id: 'Batasan izin & pengawasan manusia' },
      { en: 'AI-assisted research & drafting', id: 'Riset & penyusunan draf berbantuan AI' },
      { en: 'Intelligent operational reporting', id: 'Pelaporan operasional cerdas' },
    ],
  },
  {
    phase: 'Phase 4',
    title: { en: 'Intelligent Integration', id: 'Integrasi Cerdas' },
    status: 'Planned',
    objective: {
      en: 'Connect external applications, analytics, and knowledge across the business.',
      id: 'Menghubungkan aplikasi eksternal, analitik lanjutan, dan basis pengetahuan.',
    },
    items: [
      { en: 'Cross-application API bridges', id: 'Penghubung API lintas aplikasi' },
      { en: 'Advanced business intelligence', id: 'Intelijen bisnis lanjutan' },
      { en: 'Multi-assistant coordination', id: 'Koordinasi multi-asisten AI' },
      { en: 'Process optimization insights', id: 'Wawasan optimasi proses bisnis' },
    ],
  },
  {
    phase: 'Phase 5',
    title: { en: 'Ecosystem Expansion', id: 'Ekspansi Ekosistem' },
    status: 'Planned',
    objective: {
      en: 'Scale Indonesian technology capabilities across regional Asian markets.',
      id: 'Memperluas kapabilitas teknologi Indonesia ke pasar regional Asia.',
    },
    items: [
      { en: 'Multi-organization partner hub', id: 'Pusat kolaborasi mitra multi-organisasi' },
      { en: 'Customer-facing digital services', id: 'Layanan digital bagi pelanggan' },
      { en: 'Regional Asian infrastructure', id: 'Infrastruktur regional Asia' },
      { en: 'Enterprise compliance readiness', id: 'Kesiapan kepatuhan skala enterprise' },
    ],
  },
];

export const NUSA_FAQS: FaqEntry[] = [
  {
    question: { en: 'What is NUSA?', id: 'Apa itu NUSA?' },
    answer: {
      en: 'NUSA (PT. PALAPA NUSATECH ASIA) is an Indonesian technology company building one integrated digital business ecosystem connecting company operations, projects, teams, documents, analytics, and AI-assisted execution.',
      id: 'NUSA (PT. PALAPA NUSATECH ASIA) adalah perusahaan teknologi Indonesia yang membangun satu ekosistem bisnis digital terpadu yang menghubungkan operasional, proyek, tim, dokumen, analitik, dan asisten AI.',
    },
  },
  {
    question: { en: 'What does "Powered by Palapa" mean?', id: 'Apa arti "Powered by Palapa"?' },
    answer: {
      en: 'Palapa provides the enabling intelligence, AI reasoning, knowledge retrieval, and integration layer behind the NUSA ecosystem. Users interact solely with one unified NUSA application.',
      id: 'Palapa menyediakan lapisan kecerdasan AI, pencarian pengetahuan, dan integrasi teknologi di balik ekosistem NUSA. Pengguna tetap berinteraksi dengan satu aplikasi NUSA yang sederhana.',
    },
  },
  {
    question: {
      en: 'How does NUSA keep AI assistants safe and accountable?',
      id: 'Bagaimana NUSA menjaga asisten AI tetap aman dan terkendali?',
    },
    answer: {
      en: 'Every AI assistant runs under explicit role permissions, strict organization data isolation, and human approval checkpoints. AI assistants never act on critical external commitments without human sign-off.',
      id: 'Setiap asisten AI beroperasi dengan izin peran yang jelas, isolasi data organisasi, serta pemeriksaan persetujuan manusia untuk setiap tindakan penting.',
    },
  },
  {
    question: {
      en: 'Is NUSA suitable for growing businesses as well as enterprises?',
      id: 'Apakah NUSA sesuai untuk bisnis berkembang maupun korporasi besar?',
    },
    answer: {
      en: 'Yes. NUSA starts lean with core capabilities—Dashboard, Company, Business Operations, Projects, Documents, and AI Assistants—and expands cleanly as teams, partners, and integrations grow.',
      id: 'Ya. NUSA dimulai ramping dengan modul inti yang langsung berguna, lalu berkembang bertahap seiring bertambahnya tim, mitra, dan kebutuhan integrasi.',
    },
  },
  {
    question: {
      en: 'Can NUSA connect with our existing business software?',
      id: 'Apakah NUSA dapat terhubung dengan aplikasi bisnis yang sudah kami gunakan?',
    },
    answer: {
      en: 'Yes. The Integrations layer is designed API-first with REST endpoints and structured webhooks to connect accounting, ERP, messaging, and operational systems.',
      id: 'Ya. Lapisan Integrasi dirancang berbasis API (REST dan webhook) untuk terhubung dengan sistem akuntansi, ERP, komunikasi, dan operasional yang ada.',
    },
  },
  {
    question: {
      en: 'Where is NUSA based and what markets does it serve?',
      id: 'Di mana NUSA berkedudukan dan pasar mana yang dilayani?',
    },
    answer: {
      en: 'NUSA is founded in Indonesia under PT. PALAPA NUSATECH ASIA with a mission to serve modern businesses across Indonesia and expand Indonesian technology capabilities into Asia.',
      id: 'NUSA didirikan di Indonesia di bawah PT. PALAPA NUSATECH ASIA untuk melayani bisnis modern di Indonesia dan berekspansi ke pasar regional Asia.',
    },
  },
];
