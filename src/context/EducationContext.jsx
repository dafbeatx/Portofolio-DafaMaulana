import { educationList as defaultEducation } from '../data/education';
import { createTimelineContext } from './createTimelineContext';

const { Provider, useTimeline } = createTimelineContext({
  storageKey: 'portfolio_custom_education_v1',
  defaultItems: defaultEducation,
  hookError: 'useEducation must be used within EducationProvider',
});

export const EducationProvider = Provider;

export function useEducation() {
  const ctx = useTimeline();
  return {
    educationList: ctx.items,
    hasLocalEduOverride: ctx.hasLocalOverride,
    addEducation: ctx.addItem,
    updateEducation: ctx.updateItem,
    deleteEducation: ctx.deleteItem,
    resetEducationToRepo: ctx.resetToRepo,
    markEducationSynced: ctx.markSynced,
  };
}
