import { organizationList as defaultOrganizations } from '../data/organizations';
import { createTimelineContext } from './createTimelineContext';

const { Provider, useTimeline } = createTimelineContext({
  storageKey: 'portfolio_custom_organizations_v1',
  defaultItems: defaultOrganizations,
  hookError: 'useOrganizations must be used within OrganizationsProvider',
});

export const OrganizationsProvider = Provider;

export function useOrganizations() {
  const ctx = useTimeline();
  return {
    organizationList: ctx.items,
    hasLocalOrgOverride: ctx.hasLocalOverride,
    addOrganization: ctx.addItem,
    updateOrganization: ctx.updateItem,
    deleteOrganization: ctx.deleteItem,
    resetOrganizationsToRepo: ctx.resetToRepo,
    markOrganizationsSynced: ctx.markSynced,
  };
}
