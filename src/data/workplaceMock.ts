export type WorkplaceModuleId =
  | 'overview'
  | 'ask-mr-palapa'
  | 'applications'
  | 'intelligence'
  | 'knowledge'
  | 'engineering'
  | 'assets'
  | 'operations'
  | 'data'
  | 'projects'
  | 'reports'
  | 'settings';

export interface DemoAssetItem {
  tag: string;
  name: string;
  unit: string;
  criticality: 'High' | 'Medium' | 'Standard';
  condition: 'Nominal' | 'Watch' | 'Review Required';
  tempC: number;
  vibrationMmS: number;
  lastInspection: string;
}

export interface AgentActivityItem {
  id: string;
  role: string;
  task: string;
  status: 'Awaiting Human Review' | 'Conceptual Draft Ready' | 'In Queue';
  evidence: string;
  finding: string;
  humanReview: 'Pending Engineer Sign-Off' | 'Approved (Demo)' | 'Review Requested';
}

export const WORKPLACE_DEMO_ASSETS: DemoAssetItem[] = [
  {
    tag: 'P-101A',
    name: 'Primary Cooling Water Pump A',
    unit: 'Utilities Unit 01',
    criticality: 'High',
    condition: 'Nominal',
    tempC: 54.2,
    vibrationMmS: 1.8,
    lastInspection: 'Demo Log · 4d ago',
  },
  {
    tag: 'K-204',
    name: 'Rotary Kiln Main Drive Gearbox',
    unit: 'Pyroprocessing Line 2',
    criticality: 'High',
    condition: 'Watch',
    tempC: 71.6,
    vibrationMmS: 3.9,
    lastInspection: 'Demo Log · 1d ago',
  },
  {
    tag: 'C-302B',
    name: 'Process Air Centrifugal Compressor',
    unit: 'Compression Bay B',
    criticality: 'High',
    condition: 'Review Required',
    tempC: 83.4,
    vibrationMmS: 5.1,
    lastInspection: 'Demo Log · 6h ago',
  },
  {
    tag: 'E-118',
    name: 'Shell & Tube Feed Preheater',
    unit: 'Process Train 01',
    criticality: 'Medium',
    condition: 'Nominal',
    tempC: 118.0,
    vibrationMmS: 0.7,
    lastInspection: 'Demo Log · 9d ago',
  },
  {
    tag: 'M-405',
    name: 'Vertical Roller Mill Classifier',
    unit: 'Grinding Circuit 4',
    criticality: 'High',
    condition: 'Watch',
    tempC: 67.8,
    vibrationMmS: 3.4,
    lastInspection: 'Demo Log · 2d ago',
  },
];

export const CONCEPTUAL_AGENT_ROLES = [
  'Orchestrator',
  'Research',
  'Engineering',
  'Reliability',
  'Data Analyst',
  'Knowledge',
  'Supply Chain',
  'Solution Architect',
  'Report Generator',
  'Quality & Validation',
] as const;

export const DEMO_AGENT_ACTIVITIES: AgentActivityItem[] = [
  {
    id: 'AGT-01',
    role: 'Orchestrator',
    task: 'Coordinate multidisciplinary triage for C-302B elevated bearing temperature',
    status: 'Awaiting Human Review',
    evidence: 'Demo Telemetry Trend + Maintenance History #WO-412',
    finding: 'Routed thermal & vibration checks to Reliability and Engineering concepts.',
    humanReview: 'Pending Engineer Sign-Off',
  },
  {
    id: 'AGT-02',
    role: 'Reliability',
    task: 'Compare C-302B vibration profile against historical coupling wear signatures',
    status: 'Conceptual Draft Ready',
    evidence: 'Demo FMEA Entry #FM-19 · Operating Log 14d',
    finding: 'Pattern resembles early alignment drift; recommends laser alignment check.',
    humanReview: 'Pending Engineer Sign-Off',
  },
  {
    id: 'AGT-03',
    role: 'Engineering',
    task: 'Verify maximum continuous bearing housing limit in OEM datasheet',
    status: 'Conceptual Draft Ready',
    evidence: 'Knowledge Hub Doc: C-302-DS-Rev4 (Demo)',
    finding: 'OEM alarm threshold documented at 85 C; current demo reading is 83.4 C.',
    humanReview: 'Approved (Demo)',
  },
  {
    id: 'AGT-04',
    role: 'Supply Chain',
    task: 'Check critical spare mechanical seal & bearing assembly lead status',
    status: 'In Queue',
    evidence: 'Demo Spare Catalog #SP-302-BRG',
    finding: 'Checking warehouse reserve allocation before turnaround scheduling.',
    humanReview: 'Review Requested',
  },
  {
    id: 'AGT-05',
    role: 'Quality & Validation',
    task: 'Audit citation completeness and confidence boundaries on C-302B brief',
    status: 'Awaiting Human Review',
    evidence: 'Traceability Gate · 3/3 Sources Linked',
    finding: 'All cited thresholds match uploaded demo engineering specifications.',
    humanReview: 'Pending Engineer Sign-Off',
  },
];

export const DEMO_KNOWLEDGE_DOCS = [
  {
    id: 'DOC-ENG-104',
    title: 'Rotating Equipment Vibration & Thermal Alarm Thresholds',
    discipline: 'Reliability Engineering',
    updated: 'Demo Reference · Rev 3',
    summary: 'Standard alert bands and inspection escalation criteria for critical pumps, fans, and compressors.',
  },
  {
    id: 'DOC-OPS-212',
    title: 'Process Train Shift Handover & Exception Logging Standard',
    discipline: 'Industrial Operations',
    updated: 'Demo Reference · Rev 2',
    summary: 'Structured shift handover checklist ensuring abnormal conditions transfer cleanly between crews.',
  },
  {
    id: 'DOC-DAT-089',
    title: 'Canonical Asset Tagging & Historian Mapping Convention',
    discipline: 'Data & Integration',
    updated: 'Demo Reference · Rev 1',
    summary: 'Naming structure linking SCADA/DCS point IDs to plant asset hierarchies and maintenance records.',
  },
  {
    id: 'DOC-ENG-307',
    title: 'Heat Exchanger Fouling Evaluation & Cleaning Trigger Guide',
    discipline: 'Process Engineering',
    updated: 'Demo Reference · Rev 4',
    summary: 'Step-by-step differential pressure and thermal approach verification procedure.',
  },
];

export const DEMO_PROJECTS = [
  {
    id: 'PRJ-01',
    name: 'Compression Bay B Reliability Review',
    stage: 'ANALYZE',
    lead: 'Reliability Team (Demo)',
    progress: 65,
    due: 'Demo Milestone · Week 3',
  },
  {
    id: 'PRJ-02',
    name: 'Utilities Tag Contextualization Mapping',
    stage: 'CONNECT',
    lead: 'OT/IT Integration (Demo)',
    progress: 40,
    due: 'Demo Milestone · Week 6',
  },
  {
    id: 'PRJ-03',
    name: 'Engineering SOP Consolidation',
    stage: 'UNDERSTAND',
    lead: 'Process Engineering (Demo)',
    progress: 80,
    due: 'Demo Milestone · Week 2',
  },
];
