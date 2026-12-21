import React from 'react';
import { Route, Routes } from 'react-router-dom';
import { WorkplaceAuthProvider, useWorkplaceAuth } from '../../contexts/WorkplaceAuthContext';
import {
  NusaCompanyView,
  NusaIntegrationsView,
  NusaPeopleView,
} from './NusaAppViews';
import { WorkplaceAcceptInviteView } from './WorkplaceAcceptInviteView';
import { WorkplaceAdminView } from './WorkplaceAdminView';
import { WorkplaceAskMrPalapa } from './WorkplaceAskMrPalapa';
import { WorkplaceBillingView } from './WorkplaceBillingView';
import { WorkplaceDocumentsView } from './WorkplaceDocumentsView';
import { WorkplaceLayout } from './WorkplaceLayout';
import {
  WorkplaceAssetsView,
  WorkplaceDataView,
  WorkplaceEngineeringView,
  WorkplaceIntelligenceView,
  WorkplaceKnowledgeView,
  WorkplaceOperationsView,
} from './WorkplaceModules';
import {
  WorkplaceApplicationsView,
  WorkplaceOverview,
  WorkplaceProjectsView,
  WorkplaceReportsView,
  WorkplaceSettingsView,
} from './WorkplaceOverview';

function WorkplaceRoutes() {
  const { activeWorkspace, user } = useWorkplaceAuth();
  const activePersona =
    activeWorkspace?.workspacePersona ?? user?.jobTitle ?? 'Business Operations Lead';

  return (
    <WorkplaceLayout>
      <Routes>
        {/* Exact 10 Unified NUSA Platform Routes */}
        <Route index element={<WorkplaceOverview demoRole={activePersona} />} />
        <Route path="company" element={<NusaCompanyView />} />
        <Route path="operations" element={<WorkplaceOperationsView />} />
        <Route path="projects" element={<WorkplaceProjectsView />} />
        <Route path="people" element={<NusaPeopleView />} />
        <Route path="ai-assistants" element={<WorkplaceAskMrPalapa />} />
        <Route path="documents" element={<WorkplaceDocumentsView />} />
        <Route path="analytics" element={<WorkplaceReportsView />} />
        <Route path="integrations" element={<NusaIntegrationsView />} />
        <Route path="settings" element={<WorkplaceSettingsView />} />

        {/* Backwards-compatible internal routes */}
        <Route path="ask-mr-palapa" element={<WorkplaceAskMrPalapa />} />
        <Route path="applications" element={<WorkplaceApplicationsView />} />
        <Route path="intelligence" element={<WorkplaceIntelligenceView />} />
        <Route path="knowledge" element={<WorkplaceKnowledgeView />} />
        <Route path="engineering" element={<WorkplaceEngineeringView />} />
        <Route path="assets" element={<WorkplaceAssetsView />} />
        <Route path="data" element={<WorkplaceDataView />} />
        <Route path="reports" element={<WorkplaceReportsView />} />
        <Route path="billing" element={<WorkplaceBillingView />} />
        <Route path="admin" element={<WorkplaceAdminView />} />
        <Route path="accept-invite" element={<WorkplaceAcceptInviteView />} />
        <Route path="*" element={<WorkplaceOverview demoRole={activePersona} />} />
      </Routes>
    </WorkplaceLayout>
  );
}

export function WorkplaceRouter() {
  return (
    <WorkplaceAuthProvider>
      <WorkplaceRoutes />
    </WorkplaceAuthProvider>
  );
}
