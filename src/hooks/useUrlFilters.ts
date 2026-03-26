import { useEffect } from 'react';
import { useStore } from '../store/useStore';

export const useUrlFilters = () => {
  const { setFilters, filterStatuses, filterPriorities, filterAssignees, filterDateRange } = useStore();

  // Load from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const statuses = params.getAll('status');
    const priorities = params.getAll('priority');
    const assignees = params.getAll('assignee');
    const from = params.get('from');
    const to = params.get('to');

    setFilters({
      filterStatuses: statuses,
      filterPriorities: priorities,
      filterAssignees: assignees,
      filterDateRange: from && to ? { from, to } : null,
    });
  }, [setFilters]);

  // Sync state to URL
  useEffect(() => {
    const params = new URLSearchParams();
    filterStatuses.forEach(s => params.append('status', s));
    filterPriorities.forEach(p => params.append('priority', p));
    filterAssignees.forEach(a => params.append('assignee', a));
    
    if (filterDateRange) {
      params.append('from', filterDateRange.from);
      params.append('to', filterDateRange.to);
    }

    const currentUrl = new URL(window.location.href);
    currentUrl.search = params.toString();
    
    // Only push if different to prevent infinite loops / history bloat
    if (window.location.search !== currentUrl.search) {
      window.history.pushState({}, '', currentUrl.toString());
    }
  }, [filterStatuses, filterPriorities, filterAssignees, filterDateRange]);

  // Handle popstate for back navigation
  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      setFilters({
        filterStatuses: params.getAll('status'),
        filterPriorities: params.getAll('priority'),
        filterAssignees: params.getAll('assignee'),
        filterDateRange: params.get('from') && params.get('to') ? { from: params.get('from')!, to: params.get('to')! } : null,
      });
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [setFilters]);
};
