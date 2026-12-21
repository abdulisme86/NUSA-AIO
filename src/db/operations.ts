import crypto from 'node:crypto';
import { and, desc, eq } from 'drizzle-orm';
import { db } from './index.ts';
import {
  auditLogs,
  contactInquiries,
  documents,
  engineeringCalculations,
  memberships,
  researchStudies,
  workspaceAssets,
  workspaceProjects,
  workspaceReports,
  workspaceTasks,
  type AssetCondition,
  type AssetCriticality,
  type MembershipRole,
  type ProjectStage,
  type ReportTemplateType,
  type ResearchStatus,
  type TaskPriority,
} from './schema.ts';

async function getMemberRole(userId: number, organizationId: number): Promise<MembershipRole | null> {
  const [row] = await db
    .select({ role: memberships.role })
    .from(memberships)
    .where(
      and(
        eq(memberships.organizationId, organizationId),
        eq(memberships.userId, userId),
        eq(memberships.status, 'active'),
      ),
    )
    .limit(1);
  return row?.role ?? null;
}

function canWriteOperations(role: MembershipRole): boolean {
  return role !== 'viewer';
}

function canManageDeletes(role: MembershipRole): boolean {
  return role === 'owner' || role === 'admin' || role === 'engineer';
}

async function ensureStarterOperationalData(organizationId: number, userId: number) {
  const [seededFlag] = await db
    .select({ id: auditLogs.id })
    .from(auditLogs)
    .where(
      and(
        eq(auditLogs.organizationId, organizationId),
        eq(auditLogs.action, 'workspace.operational_seeded'),
      ),
    )
    .limit(1);

  if (seededFlag) return;

  await db.transaction(async (tx) => {
    const [existingAssets] = await tx
      .select({ id: workspaceAssets.id })
      .from(workspaceAssets)
      .where(eq(workspaceAssets.organizationId, organizationId))
      .limit(1);

    if (!existingAssets) {
      await tx.insert(workspaceAssets).values([
        {
          organizationId,
          createdByUserId: userId,
          tag: 'P-101A',
          name: 'Primary Cooling Water Pump A',
          unit: 'Utilities Unit 01',
          criticality: 'High',
          condition: 'Nominal',
          tempC: 54.2,
          vibrationMmS: 1.8,
          lastInspectionNote: 'Baseline seal and bearing check nominal',
        },
        {
          organizationId,
          createdByUserId: userId,
          tag: 'K-204',
          name: 'Rotary Kiln Main Drive Gearbox',
          unit: 'Pyroprocessing Line 2',
          criticality: 'High',
          condition: 'Watch',
          tempC: 71.6,
          vibrationMmS: 3.9,
          lastInspectionNote: 'Oil sample scheduled for turnaround prep',
        },
        {
          organizationId,
          createdByUserId: userId,
          tag: 'C-302B',
          name: 'Process Air Centrifugal Compressor',
          unit: 'Compression Bay B',
          criticality: 'High',
          condition: 'Review Required',
          tempC: 83.4,
          vibrationMmS: 5.1,
          lastInspectionNote: 'Elevated DE bearing temperature near 85 C OEM threshold',
        },
        {
          organizationId,
          createdByUserId: userId,
          tag: 'E-118',
          name: 'Shell & Tube Feed Preheater',
          unit: 'Process Train 01',
          criticality: 'Medium',
          condition: 'Nominal',
          tempC: 118.0,
          vibrationMmS: 0.7,
          lastInspectionNote: 'Differential pressure within clean envelope',
        },
        {
          organizationId,
          createdByUserId: userId,
          tag: 'M-405',
          name: 'Vertical Roller Mill Classifier',
          unit: 'Grinding Circuit 4',
          criticality: 'High',
          condition: 'Watch',
          tempC: 67.8,
          vibrationMmS: 3.4,
          lastInspectionNote: 'Monitor gearbox casing harmonics during peak feed',
        },
      ]);
    }

    const [existingProjects] = await tx
      .select({ id: workspaceProjects.id })
      .from(workspaceProjects)
      .where(eq(workspaceProjects.organizationId, organizationId))
      .limit(1);

    if (!existingProjects) {
      await tx.insert(workspaceProjects).values([
        {
          organizationId,
          createdByUserId: userId,
          code: 'PRJ-01',
          name: 'Compression Bay B Reliability Review',
          stage: 'ANALYZE',
          lead: 'Reliability Engineering',
          progress: 65,
          dueLabel: 'Turnaround Window W3',
          notes: 'Laser alignment verification & bearing thermal trend correlation for C-302B.',
        },
        {
          organizationId,
          createdByUserId: userId,
          code: 'PRJ-02',
          name: 'Utilities Tag Contextualization Mapping',
          stage: 'CONNECT',
          lead: 'OT/IT Integration',
          progress: 40,
          dueLabel: 'Milestone W6',
          notes: 'Aligning DCS/SCADA tags against canonical asset registry.',
        },
        {
          organizationId,
          createdByUserId: userId,
          code: 'PRJ-03',
          name: 'Rotating Equipment SOP Consolidation',
          stage: 'UNDERSTAND',
          lead: 'Process Engineering',
          progress: 80,
          dueLabel: 'Active Sprint',
          notes: 'Indexing OEM alarm limits into the shared Knowledge Center.',
        },
      ]);
    }

    const [existingTasks] = await tx
      .select({ id: workspaceTasks.id })
      .from(workspaceTasks)
      .where(eq(workspaceTasks.organizationId, organizationId))
      .limit(1);

    if (!existingTasks) {
      await tx.insert(workspaceTasks).values([
        {
          organizationId,
          createdByUserId: userId,
          title: 'Review C-302B compressor bearing temperature brief & OEM limits',
          priority: 'High',
          assetTag: 'C-302B',
          done: false,
        },
        {
          organizationId,
          createdByUserId: userId,
          title: 'Verify K-204 kiln drive gearbox oil sample prior to turnaround',
          priority: 'Medium',
          assetTag: 'K-204',
          done: false,
        },
        {
          organizationId,
          createdByUserId: userId,
          title: 'Confirm P-101A hydraulic duty margin against motor nameplate',
          priority: 'Normal',
          assetTag: 'P-101A',
          done: true,
        },
      ]);
    }

    const [existingResearch] = await tx
      .select({ id: researchStudies.id })
      .from(researchStudies)
      .where(eq(researchStudies.organizationId, organizationId))
      .limit(1);

    if (!existingResearch) {
      await tx.insert(researchStudies).values([
        {
          organizationId,
          createdByUserId: userId,
          title: 'Centrifugal Compressor Alignment Drift vs DE Bearing Temperature',
          discipline: 'Reliability Engineering',
          hypothesis:
            'Vibration increases above 4.5 mm/s RMS precede bearing housing spikes beyond 80 C by 48–72 hours under partial suction throttling.',
          status: 'Active',
          findings:
            'Initial correlation on C-302B shows 1X axial harmonic growth preceding thermal climb.',
        },
      ]);
    }

    await tx.insert(auditLogs).values({
      organizationId,
      actorUserId: userId,
      action: 'workspace.operational_seeded',
      targetType: 'organization',
      targetId: String(organizationId),
      metadataJson: { starterRecords: true },
    });
  });
}

export async function getWorkspaceOverviewData(userId: number, organizationId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role) return { forbidden: true as const };

  await ensureStarterOperationalData(organizationId, userId);

  const [projects, assets, tasks, docs] = await Promise.all([
    db
      .select()
      .from(workspaceProjects)
      .where(eq(workspaceProjects.organizationId, organizationId))
      .orderBy(desc(workspaceProjects.updatedAt))
      .limit(5),
    db
      .select()
      .from(workspaceAssets)
      .where(eq(workspaceAssets.organizationId, organizationId))
      .orderBy(workspaceAssets.id)
      .limit(5),
    db
      .select()
      .from(workspaceTasks)
      .where(eq(workspaceTasks.organizationId, organizationId))
      .orderBy(workspaceTasks.done, desc(workspaceTasks.createdAt)),
    db
      .select({
        id: documents.id,
        title: documents.title,
        discipline: documents.discipline,
        visibility: documents.visibility,
        createdAt: documents.createdAt,
      })
      .from(documents)
      .where(eq(documents.organizationId, organizationId))
      .orderBy(desc(documents.createdAt))
      .limit(4),
  ]);

  return {
    forbidden: false as const,
    role,
    overview: {
      projects,
      assets,
      tasks,
      documents: docs,
    },
  };
}

// Assets
export async function listAssetsForOrg(userId: number, organizationId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role) return { forbidden: true as const };

  await ensureStarterOperationalData(organizationId, userId);
  const assets = await db
    .select()
    .from(workspaceAssets)
    .where(eq(workspaceAssets.organizationId, organizationId))
    .orderBy(workspaceAssets.id);

  return { forbidden: false as const, role, assets };
}

export async function createAssetForOrg(params: {
  userId: number;
  organizationId: number;
  tag: string;
  name: string;
  unit: string;
  criticality: AssetCriticality;
  condition: AssetCondition;
  tempC: number;
  vibrationMmS: number;
  lastInspectionNote: string;
}) {
  const role = await getMemberRole(params.userId, params.organizationId);
  if (!role || !canWriteOperations(role)) return { forbidden: true as const };

  const [asset] = await db
    .insert(workspaceAssets)
    .values({
      organizationId: params.organizationId,
      createdByUserId: params.userId,
      tag: params.tag.trim().toUpperCase(),
      name: params.name.trim(),
      unit: params.unit.trim(),
      criticality: params.criticality,
      condition: params.condition,
      tempC: params.tempC,
      vibrationMmS: params.vibrationMmS,
      lastInspectionNote: params.lastInspectionNote.trim() || 'Initial registration',
      lastInspectedAt: new Date(),
    })
    .returning();

  return { forbidden: false as const, asset };
}

export async function updateAssetForOrg(params: {
  userId: number;
  organizationId: number;
  assetId: number;
  condition?: AssetCondition;
  tempC?: number;
  vibrationMmS?: number;
  lastInspectionNote?: string;
  markInspected?: boolean;
}) {
  const role = await getMemberRole(params.userId, params.organizationId);
  if (!role || !canWriteOperations(role)) return { status: 'forbidden' as const };

  const [updated] = await db
    .update(workspaceAssets)
    .set({
      ...(params.condition !== undefined ? { condition: params.condition } : {}),
      ...(params.tempC !== undefined ? { tempC: params.tempC } : {}),
      ...(params.vibrationMmS !== undefined ? { vibrationMmS: params.vibrationMmS } : {}),
      ...(params.lastInspectionNote !== undefined
        ? { lastInspectionNote: params.lastInspectionNote.trim() }
        : {}),
      ...(params.markInspected ? { lastInspectedAt: new Date() } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(workspaceAssets.id, params.assetId),
        eq(workspaceAssets.organizationId, params.organizationId),
      ),
    )
    .returning();

  if (!updated) return { status: 'not_found' as const };
  return { status: 'ok' as const, asset: updated };
}

export async function deleteAssetForOrg(userId: number, organizationId: number, assetId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role || !canManageDeletes(role)) return { status: 'forbidden' as const };

  const [deleted] = await db
    .delete(workspaceAssets)
    .where(
      and(eq(workspaceAssets.id, assetId), eq(workspaceAssets.organizationId, organizationId)),
    )
    .returning({ id: workspaceAssets.id });

  if (!deleted) return { status: 'not_found' as const };
  return { status: 'ok' as const };
}

// Projects
export async function listProjectsForOrg(userId: number, organizationId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role) return { forbidden: true as const };

  await ensureStarterOperationalData(organizationId, userId);
  const projects = await db
    .select()
    .from(workspaceProjects)
    .where(eq(workspaceProjects.organizationId, organizationId))
    .orderBy(desc(workspaceProjects.updatedAt));

  return { forbidden: false as const, role, projects };
}

export async function createProjectForOrg(params: {
  userId: number;
  organizationId: number;
  name: string;
  stage: ProjectStage;
  lead: string;
  dueLabel: string;
  notes?: string;
}) {
  const role = await getMemberRole(params.userId, params.organizationId);
  if (!role || !canWriteOperations(role)) return { forbidden: true as const };

  const existing = await db
    .select({ id: workspaceProjects.id })
    .from(workspaceProjects)
    .where(eq(workspaceProjects.organizationId, params.organizationId));

  const code = `PRJ-${String(existing.length + 1).padStart(2, '0')}`;
  const [project] = await db
    .insert(workspaceProjects)
    .values({
      organizationId: params.organizationId,
      createdByUserId: params.userId,
      code,
      name: params.name.trim(),
      stage: params.stage,
      lead: params.lead.trim(),
      progress: 15,
      dueLabel: params.dueLabel.trim() || 'Active Sprint',
      notes: (params.notes ?? '').trim(),
    })
    .returning();

  return { forbidden: false as const, project };
}

export async function updateProjectForOrg(params: {
  userId: number;
  organizationId: number;
  projectId: number;
  stage?: ProjectStage;
  progress?: number;
  notes?: string;
}) {
  const role = await getMemberRole(params.userId, params.organizationId);
  if (!role || !canWriteOperations(role)) return { status: 'forbidden' as const };

  const [updated] = await db
    .update(workspaceProjects)
    .set({
      ...(params.stage !== undefined ? { stage: params.stage } : {}),
      ...(params.progress !== undefined
        ? { progress: Math.max(0, Math.min(100, Math.round(params.progress))) }
        : {}),
      ...(params.notes !== undefined ? { notes: params.notes.trim() } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(workspaceProjects.id, params.projectId),
        eq(workspaceProjects.organizationId, params.organizationId),
      ),
    )
    .returning();

  if (!updated) return { status: 'not_found' as const };
  return { status: 'ok' as const, project: updated };
}

export async function deleteProjectForOrg(userId: number, organizationId: number, projectId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role || !canManageDeletes(role)) return { status: 'forbidden' as const };

  const [deleted] = await db
    .delete(workspaceProjects)
    .where(
      and(eq(workspaceProjects.id, projectId), eq(workspaceProjects.organizationId, organizationId)),
    )
    .returning({ id: workspaceProjects.id });

  if (!deleted) return { status: 'not_found' as const };
  return { status: 'ok' as const };
}

// Tasks
export async function createTaskForOrg(params: {
  userId: number;
  organizationId: number;
  title: string;
  priority: TaskPriority;
  assetTag?: string;
}) {
  const role = await getMemberRole(params.userId, params.organizationId);
  if (!role || !canWriteOperations(role)) return { forbidden: true as const };

  const [task] = await db
    .insert(workspaceTasks)
    .values({
      organizationId: params.organizationId,
      createdByUserId: params.userId,
      title: params.title.trim(),
      priority: params.priority,
      assetTag: params.assetTag?.trim() ? params.assetTag.trim().toUpperCase() : null,
      done: false,
    })
    .returning();

  return { forbidden: false as const, task };
}

export async function updateTaskForOrg(params: {
  userId: number;
  organizationId: number;
  taskId: number;
  done: boolean;
}) {
  const role = await getMemberRole(params.userId, params.organizationId);
  if (!role || !canWriteOperations(role)) return { status: 'forbidden' as const };

  const [updated] = await db
    .update(workspaceTasks)
    .set({ done: params.done, updatedAt: new Date() })
    .where(
      and(
        eq(workspaceTasks.id, params.taskId),
        eq(workspaceTasks.organizationId, params.organizationId),
      ),
    )
    .returning();

  if (!updated) return { status: 'not_found' as const };
  return { status: 'ok' as const, task: updated };
}

export async function deleteTaskForOrg(userId: number, organizationId: number, taskId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role || !canWriteOperations(role)) return { status: 'forbidden' as const };

  const [deleted] = await db
    .delete(workspaceTasks)
    .where(
      and(eq(workspaceTasks.id, taskId), eq(workspaceTasks.organizationId, organizationId)),
    )
    .returning({ id: workspaceTasks.id });

  if (!deleted) return { status: 'not_found' as const };
  return { status: 'ok' as const };
}

// Engineering Calculations
export async function listEngineeringCalcs(userId: number, organizationId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role) return { forbidden: true as const };

  const calculations = await db
    .select()
    .from(engineeringCalculations)
    .where(eq(engineeringCalculations.organizationId, organizationId))
    .orderBy(desc(engineeringCalculations.createdAt))
    .limit(25);

  return { forbidden: false as const, role, calculations };
}

export async function saveEngineeringCalc(params: {
  userId: number;
  organizationId: number;
  title: string;
  equipmentTag: string;
  flowM3H: number;
  headM: number;
  efficiencyPct: number;
  fluidDensityKgM3: number;
  notes?: string;
}) {
  const role = await getMemberRole(params.userId, params.organizationId);
  if (!role || !canWriteOperations(role)) return { forbidden: true as const };

  const hydraulicKw =
    (params.fluidDensityKgM3 * 9.81 * (params.flowM3H / 3600) * params.headM) / 1000;
  const shaftKw = hydraulicKw / Math.max(0.1, params.efficiencyPct / 100);

  const [calc] = await db
    .insert(engineeringCalculations)
    .values({
      organizationId: params.organizationId,
      createdByUserId: params.userId,
      title: params.title.trim(),
      equipmentTag: params.equipmentTag.trim().toUpperCase(),
      flowM3H: params.flowM3H,
      headM: params.headM,
      efficiencyPct: params.efficiencyPct,
      fluidDensityKgM3: params.fluidDensityKgM3,
      hydraulicKw: Number(hydraulicKw.toFixed(3)),
      shaftKw: Number(shaftKw.toFixed(3)),
      notes: (params.notes ?? '').trim(),
    })
    .returning();

  return { forbidden: false as const, calculation: calc };
}

export async function deleteEngineeringCalc(userId: number, organizationId: number, calcId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role || !canManageDeletes(role)) return { status: 'forbidden' as const };

  const [deleted] = await db
    .delete(engineeringCalculations)
    .where(
      and(
        eq(engineeringCalculations.id, calcId),
        eq(engineeringCalculations.organizationId, organizationId),
      ),
    )
    .returning({ id: engineeringCalculations.id });

  if (!deleted) return { status: 'not_found' as const };
  return { status: 'ok' as const };
}

// Workspace Reports
export async function listReportsForOrg(userId: number, organizationId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role) return { forbidden: true as const };

  await ensureStarterOperationalData(organizationId, userId);

  const [reports, assets, projects, tasks] = await Promise.all([
    db
      .select()
      .from(workspaceReports)
      .where(eq(workspaceReports.organizationId, organizationId))
      .orderBy(desc(workspaceReports.createdAt))
      .limit(25),
    db
      .select()
      .from(workspaceAssets)
      .where(eq(workspaceAssets.organizationId, organizationId))
      .orderBy(workspaceAssets.id),
    db
      .select()
      .from(workspaceProjects)
      .where(eq(workspaceProjects.organizationId, organizationId))
      .orderBy(desc(workspaceProjects.updatedAt)),
    db
      .select()
      .from(workspaceTasks)
      .where(eq(workspaceTasks.organizationId, organizationId)),
  ]);

  return {
    forbidden: false as const,
    role,
    reports,
    liveContext: {
      assetCount: assets.length,
      watchAssets: assets.filter((a) => a.condition !== 'Nominal'),
      projectCount: projects.length,
      openTasksCount: tasks.filter((t) => !t.done).length,
      projects: projects.slice(0, 5),
    },
  };
}

export async function createReportForOrg(params: {
  userId: number;
  organizationId: number;
  templateType: ReportTemplateType;
  title: string;
  content: string;
}) {
  const role = await getMemberRole(params.userId, params.organizationId);
  if (!role || !canWriteOperations(role)) return { forbidden: true as const };

  const [report] = await db
    .insert(workspaceReports)
    .values({
      organizationId: params.organizationId,
      createdByUserId: params.userId,
      templateType: params.templateType,
      title: params.title.trim(),
      content: params.content.trim(),
    })
    .returning();

  return { forbidden: false as const, report };
}

export async function deleteReportForOrg(userId: number, organizationId: number, reportId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role || !canManageDeletes(role)) return { status: 'forbidden' as const };

  const [deleted] = await db
    .delete(workspaceReports)
    .where(
      and(eq(workspaceReports.id, reportId), eq(workspaceReports.organizationId, organizationId)),
    )
    .returning({ id: workspaceReports.id });

  if (!deleted) return { status: 'not_found' as const };
  return { status: 'ok' as const };
}

// Industrial Research Studies
export async function listResearchStudiesForOrg(userId: number, organizationId: number) {
  const role = await getMemberRole(userId, organizationId);
  if (!role) return { forbidden: true as const };

  await ensureStarterOperationalData(organizationId, userId);

  const studies = await db
    .select()
    .from(researchStudies)
    .where(eq(researchStudies.organizationId, organizationId))
    .orderBy(desc(researchStudies.updatedAt));

  return { forbidden: false as const, role, studies };
}

export async function createResearchStudyForOrg(params: {
  userId: number;
  organizationId: number;
  title: string;
  discipline: string;
  hypothesis: string;
  status: ResearchStatus;
  findings?: string;
}) {
  const role = await getMemberRole(params.userId, params.organizationId);
  if (!role || !canWriteOperations(role)) return { forbidden: true as const };

  const [study] = await db
    .insert(researchStudies)
    .values({
      organizationId: params.organizationId,
      createdByUserId: params.userId,
      title: params.title.trim(),
      discipline: params.discipline.trim(),
      hypothesis: params.hypothesis.trim(),
      status: params.status,
      findings: (params.findings ?? '').trim(),
    })
    .returning();

  return { forbidden: false as const, study };
}

export async function updateResearchStudyForOrg(params: {
  userId: number;
  organizationId: number;
  studyId: number;
  status?: ResearchStatus;
  findings?: string;
}) {
  const role = await getMemberRole(params.userId, params.organizationId);
  if (!role || !canWriteOperations(role)) return { status: 'forbidden' as const };

  const [updated] = await db
    .update(researchStudies)
    .set({
      ...(params.status !== undefined ? { status: params.status } : {}),
      ...(params.findings !== undefined ? { findings: params.findings.trim() } : {}),
      updatedAt: new Date(),
    })
    .where(
      and(
        eq(researchStudies.id, params.studyId),
        eq(researchStudies.organizationId, params.organizationId),
      ),
    )
    .returning();

  if (!updated) return { status: 'not_found' as const };
  return { status: 'ok' as const, study: updated };
}

export async function deleteResearchStudyForOrg(
  userId: number,
  organizationId: number,
  studyId: number,
) {
  const role = await getMemberRole(userId, organizationId);
  if (!role || !canManageDeletes(role)) return { status: 'forbidden' as const };

  const [deleted] = await db
    .delete(researchStudies)
    .where(
      and(
        eq(researchStudies.id, studyId),
        eq(researchStudies.organizationId, organizationId),
      ),
    )
    .returning({ id: researchStudies.id });

  if (!deleted) return { status: 'not_found' as const };
  return { status: 'ok' as const };
}

// Public Contact Inquiries
export async function submitPublicContactInquiry(params: {
  fullName: string;
  organization: string;
  email: string;
  inquiryType: string;
  subject: string;
  message: string;
  ipAddress?: string | null;
}) {
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  const referenceCode = `INQ-${new Date().getUTCFullYear()}-${suffix}`;

  const [created] = await db
    .insert(contactInquiries)
    .values({
      referenceCode,
      fullName: params.fullName.trim(),
      organization: params.organization.trim(),
      email: params.email.trim().toLowerCase(),
      inquiryType: params.inquiryType.trim(),
      subject: params.subject.trim(),
      message: params.message.trim(),
      ipAddress: params.ipAddress ?? null,
      status: 'new',
    })
    .returning({
      id: contactInquiries.id,
      referenceCode: contactInquiries.referenceCode,
      createdAt: contactInquiries.createdAt,
    });

  return created;
}

export async function listContactInquiriesForAdmin(isPlatformAdmin: boolean) {
  if (!isPlatformAdmin) return { forbidden: true as const, inquiries: [] };

  const inquiries = await db
    .select({
      id: contactInquiries.id,
      referenceCode: contactInquiries.referenceCode,
      fullName: contactInquiries.fullName,
      organization: contactInquiries.organization,
      email: contactInquiries.email,
      inquiryType: contactInquiries.inquiryType,
      subject: contactInquiries.subject,
      message: contactInquiries.message,
      status: contactInquiries.status,
      createdAt: contactInquiries.createdAt,
    })
    .from(contactInquiries)
    .orderBy(desc(contactInquiries.createdAt))
    .limit(25);

  return { forbidden: false as const, inquiries };
}
