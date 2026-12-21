import { relations } from 'drizzle-orm';
import {
  boolean,
  doublePrecision,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  vector,
} from 'drizzle-orm/pg-core';

export type AccountType = 'personal' | 'enterprise';
export type PlanTier =
  | 'personal_free'
  | 'personal_pro'
  | 'enterprise_medium'
  | 'enterprise_large';
export type MembershipRole = 'owner' | 'admin' | 'engineer' | 'operator' | 'viewer';
export type MembershipStatus = 'active' | 'invited' | 'suspended';
export type SubscriptionStatus = 'active' | 'trialing' | 'past_due' | 'canceled';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  displayName: text('display_name').notNull(),
  photoUrl: text('photo_url'),
  jobTitle: text('job_title').notNull().default('Reliability Engineer'),
  isPlatformAdmin: boolean('is_platform_admin').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const organizations = pgTable('organizations', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  accountType: text('account_type').$type<AccountType>().notNull().default('personal'),
  planTier: text('plan_tier').$type<PlanTier>().notNull().default('personal_free'),
  ownerUserId: integer('owner_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  industrySector: text('industry_sector').notNull().default('Process & Manufacturing'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const memberships = pgTable(
  'memberships',
  {
    id: serial('id').primaryKey(),
    organizationId: integer('organization_id')
      .references(() => organizations.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    role: text('role').$type<MembershipRole>().notNull().default('owner'),
    workspacePersona: text('workspace_persona').notNull().default('Reliability Engineer'),
    status: text('status').$type<MembershipStatus>().notNull().default('active'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('memberships_org_user_uidx').on(table.organizationId, table.userId)],
);

export const subscriptions = pgTable('subscriptions', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  planTier: text('plan_tier').$type<PlanTier>().notNull().default('personal_free'),
  status: text('status').$type<SubscriptionStatus>().notNull().default('active'),
  monthlyMessageLimit: integer('monthly_message_limit').notNull().default(50),
  documentLimit: integer('document_limit').notNull().default(5),
  storageMbLimit: integer('storage_mb_limit').notNull().default(50),
  seatLimit: integer('seat_limit').notNull().default(1),
  stripeCustomerId: text('stripe_customer_id'),
  stripeSubscriptionId: text('stripe_subscription_id'),
  currentPeriodStart: timestamp('current_period_start', { withTimezone: true })
    .defaultNow()
    .notNull(),
  currentPeriodEnd: timestamp('current_period_end', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id').references(() => organizations.id, {
    onDelete: 'set null',
  }),
  actorUserId: integer('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  targetType: text('target_type').notNull(),
  targetId: text('target_id'),
  metadataJson: jsonb('metadata_json').$type<Record<string, unknown>>(),
  ipAddress: text('ip_address'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export type ChatMessageRole = 'user' | 'assistant';

export interface MessageCitation {
  label: string;
  source: string;
  type: 'workspace' | 'standard' | 'ai_context' | 'document';
}

export type DocumentVisibility = 'private' | 'organization';
export type DocumentSourceType = 'upload' | 'knowledge_note';
export type DocumentStatus = 'processing' | 'ready' | 'failed';

export const documents = pgTable('documents', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  uploadedByUserId: integer('uploaded_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  title: text('title').notNull(),
  fileName: text('file_name').notNull(),
  mimeType: text('mime_type').notNull(),
  sizeBytes: integer('size_bytes').notNull(),
  discipline: text('discipline').notNull().default('Reliability Engineering'),
  visibility: text('visibility').$type<DocumentVisibility>().notNull().default('private'),
  sourceType: text('source_type').$type<DocumentSourceType>().notNull().default('upload'),
  summary: text('summary').notNull().default(''),
  chunkCount: integer('chunk_count').notNull().default(0),
  status: text('status').$type<DocumentStatus>().notNull().default('ready'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const documentChunks = pgTable(
  'document_chunks',
  {
    id: serial('id').primaryKey(),
    documentId: integer('document_id')
      .references(() => documents.id, { onDelete: 'cascade' })
      .notNull(),
    organizationId: integer('organization_id')
      .references(() => organizations.id, { onDelete: 'cascade' })
      .notNull(),
    uploadedByUserId: integer('uploaded_by_user_id').references(() => users.id, {
      onDelete: 'set null',
    }),
    visibility: text('visibility').$type<DocumentVisibility>().notNull().default('private'),
    chunkIndex: integer('chunk_index').notNull(),
    content: text('content').notNull(),
    tokenEstimate: integer('token_estimate').notNull().default(0),
    embedding: vector('embedding', { dimensions: 768 }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('document_chunks_org_doc_idx').on(table.organizationId, table.documentId),
    index('document_chunks_embedding_hnsw_idx').using(
      'hnsw',
      table.embedding.op('vector_cosine_ops'),
    ),
  ],
);

export const conversations = pgTable('conversations', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  title: text('title').notNull(),
  contextModule: text('context_module').notNull().default('ask-mr-palapa'),
  modelName: text('model_name').notNull().default('gemini-4-hydrogen'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  conversationId: integer('conversation_id')
    .references(() => conversations.id, { onDelete: 'cascade' })
    .notNull(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  role: text('role').$type<ChatMessageRole>().notNull(),
  content: text('content').notNull(),
  citationsJson: jsonb('citations_json').$type<MessageCitation[]>(),
  inputTokens: integer('input_tokens').notNull().default(0),
  outputTokens: integer('output_tokens').notNull().default(0),
  totalTokens: integer('total_tokens').notNull().default(0),
  modelName: text('model_name'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const usageEvents = pgTable('usage_events', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  eventType: text('event_type').notNull(),
  modelName: text('model_name').notNull(),
  inputTokens: integer('input_tokens').notNull().default(0),
  outputTokens: integer('output_tokens').notNull().default(0),
  totalTokens: integer('total_tokens').notNull().default(0),
  billingMonth: text('billing_month').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export type InviteStatus = 'pending' | 'accepted' | 'revoked';

export const workspaceInvites = pgTable('workspace_invites', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  invitedByUserId: integer('invited_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  email: text('email').notNull(),
  role: text('role').$type<MembershipRole>().notNull().default('engineer'),
  tokenHash: text('token_hash').notNull().unique(),
  status: text('status').$type<InviteStatus>().notNull().default('pending'),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export type AssetCriticality = 'High' | 'Medium' | 'Standard';
export type AssetCondition = 'Nominal' | 'Watch' | 'Review Required';
export type ProjectStage =
  | 'UNDERSTAND'
  | 'CONNECT'
  | 'ANALYZE'
  | 'DECIDE'
  | 'EXECUTE'
  | 'LEARN';
export type TaskPriority = 'High' | 'Medium' | 'Normal';
export type ReportTemplateType = 'shift' | 'reliability' | 'audit' | 'custom';
export type ResearchStatus = 'Draft' | 'Active' | 'Validated' | 'Archived';

export const workspaceAssets = pgTable('workspace_assets', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  tag: text('tag').notNull(),
  name: text('name').notNull(),
  unit: text('unit').notNull(),
  criticality: text('criticality').$type<AssetCriticality>().notNull().default('Medium'),
  condition: text('condition').$type<AssetCondition>().notNull().default('Nominal'),
  tempC: doublePrecision('temp_c').notNull().default(55),
  vibrationMmS: doublePrecision('vibration_mm_s').notNull().default(1.8),
  lastInspectionNote: text('last_inspection_note').notNull().default('Baseline verified'),
  lastInspectedAt: timestamp('last_inspected_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const workspaceProjects = pgTable('workspace_projects', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  code: text('code').notNull(),
  name: text('name').notNull(),
  stage: text('stage').$type<ProjectStage>().notNull().default('UNDERSTAND'),
  lead: text('lead').notNull().default('Reliability Team'),
  progress: integer('progress').notNull().default(0),
  dueLabel: text('due_label').notNull().default('Active Sprint'),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const workspaceTasks = pgTable('workspace_tasks', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  title: text('title').notNull(),
  priority: text('priority').$type<TaskPriority>().notNull().default('Normal'),
  assetTag: text('asset_tag'),
  done: boolean('done').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const engineeringCalculations = pgTable('engineering_calculations', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  title: text('title').notNull(),
  equipmentTag: text('equipment_tag').notNull().default('P-101A'),
  flowM3H: doublePrecision('flow_m3_h').notNull(),
  headM: doublePrecision('head_m').notNull(),
  efficiencyPct: doublePrecision('efficiency_pct').notNull(),
  fluidDensityKgM3: doublePrecision('fluid_density_kg_m3').notNull().default(1000),
  hydraulicKw: doublePrecision('hydraulic_kw').notNull(),
  shaftKw: doublePrecision('shaft_kw').notNull(),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const workspaceReports = pgTable('workspace_reports', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  templateType: text('template_type').$type<ReportTemplateType>().notNull().default('shift'),
  title: text('title').notNull(),
  content: text('content').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const researchStudies = pgTable('research_studies', {
  id: serial('id').primaryKey(),
  organizationId: integer('organization_id')
    .references(() => organizations.id, { onDelete: 'cascade' })
    .notNull(),
  createdByUserId: integer('created_by_user_id').references(() => users.id, {
    onDelete: 'set null',
  }),
  title: text('title').notNull(),
  discipline: text('discipline').notNull().default('Reliability Engineering'),
  hypothesis: text('hypothesis').notNull(),
  status: text('status').$type<ResearchStatus>().notNull().default('Active'),
  findings: text('findings').notNull().default(''),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const contactInquiries = pgTable('contact_inquiries', {
  id: serial('id').primaryKey(),
  referenceCode: text('reference_code').notNull().unique(),
  fullName: text('full_name').notNull(),
  organization: text('organization').notNull(),
  email: text('email').notNull(),
  inquiryType: text('inquiry_type').notNull(),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  ipAddress: text('ip_address'),
  status: text('status').notNull().default('new'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
});

export const usersRelations = relations(users, ({ many }) => ({
  ownedOrganizations: many(organizations),
  memberships: many(memberships),
  auditLogs: many(auditLogs),
  conversations: many(conversations),
}));

export const organizationsRelations = relations(organizations, ({ one, many }) => ({
  owner: one(users, {
    fields: [organizations.ownerUserId],
    references: [users.id],
  }),
  memberships: many(memberships),
  subscription: one(subscriptions, {
    fields: [organizations.id],
    references: [subscriptions.organizationId],
  }),
  auditLogs: many(auditLogs),
  conversations: many(conversations),
  usageEvents: many(usageEvents),
}));

export const membershipsRelations = relations(memberships, ({ one }) => ({
  organization: one(organizations, {
    fields: [memberships.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [memberships.userId],
    references: [users.id],
  }),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one }) => ({
  organization: one(organizations, {
    fields: [subscriptions.organizationId],
    references: [organizations.id],
  }),
}));

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  organization: one(organizations, {
    fields: [auditLogs.organizationId],
    references: [organizations.id],
  }),
  actor: one(users, {
    fields: [auditLogs.actorUserId],
    references: [users.id],
  }),
}));

export const conversationsRelations = relations(conversations, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [conversations.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [conversations.userId],
    references: [users.id],
  }),
  messages: many(messages),
}));

export const messagesRelations = relations(messages, ({ one }) => ({
  conversation: one(conversations, {
    fields: [messages.conversationId],
    references: [conversations.id],
  }),
  organization: one(organizations, {
    fields: [messages.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [messages.userId],
    references: [users.id],
  }),
}));

export const usageEventsRelations = relations(usageEvents, ({ one }) => ({
  organization: one(organizations, {
    fields: [usageEvents.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [usageEvents.userId],
    references: [users.id],
  }),
}));

export const documentsRelations = relations(documents, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [documents.organizationId],
    references: [organizations.id],
  }),
  uploadedBy: one(users, {
    fields: [documents.uploadedByUserId],
    references: [users.id],
  }),
  chunks: many(documentChunks),
}));

export const documentChunksRelations = relations(documentChunks, ({ one }) => ({
  document: one(documents, {
    fields: [documentChunks.documentId],
    references: [documents.id],
  }),
  organization: one(organizations, {
    fields: [documentChunks.organizationId],
    references: [organizations.id],
  }),
  uploadedBy: one(users, {
    fields: [documentChunks.uploadedByUserId],
    references: [users.id],
  }),
}));

export const workspaceInvitesRelations = relations(workspaceInvites, ({ one }) => ({
  organization: one(organizations, {
    fields: [workspaceInvites.organizationId],
    references: [organizations.id],
  }),
  invitedBy: one(users, {
    fields: [workspaceInvites.invitedByUserId],
    references: [users.id],
  }),
}));
