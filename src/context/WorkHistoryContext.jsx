import { workHistoryList as defaultWorkHistory } from '../data/workHistory';
import { createTimelineContext } from './createTimelineContext';

const { Provider, useTimeline } = createTimelineContext({
  storageKey: 'portfolio_custom_work_history_v1',
  defaultItems: defaultWorkHistory,
  hookError: 'useWorkHistory must be used within WorkHistoryProvider',
});

export const WorkHistoryProvider = Provider;

export function useWorkHistory() {
  const ctx = useTimeline();
  return {
    workHistoryList: ctx.items,
    hasLocalWorkOverride: ctx.hasLocalOverride,
    addWorkHistory: ctx.addItem,
    updateWorkHistory: ctx.updateItem,
    deleteWorkHistory: ctx.deleteItem,
    resetWorkHistoryToRepo: ctx.resetToRepo,
    markWorkHistorySynced: ctx.markSynced,
  };
}
