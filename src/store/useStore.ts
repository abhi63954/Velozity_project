import { create } from 'zustand';
import { Task, User, TaskStatus, CollabIndicator } from '../types';
import { generateTasks, USERS } from '../utils/seed';

export type ViewType = 'kanban' | 'list' | 'timeline';

interface AppState {
  tasks: Task[];
  users: User[];
  currentView: ViewType;
  setView: (view: ViewType) => void;
  updateTaskStatus: (taskId: string, status: TaskStatus) => void;
  collabIndicators: CollabIndicator[];
  setCollabIndicators: (indicators: CollabIndicator[]) => void;
  // Filters
  filterStatuses: string[];
  filterPriorities: string[];
  filterAssignees: string[];
  filterDateRange: { from: string; to: string } | null;
  setFilters: (filters: Partial<Pick<AppState, 'filterStatuses' | 'filterPriorities' | 'filterAssignees' | 'filterDateRange'>>) => void;
  clearFilters: () => void;
}

const initialTasks = generateTasks(500);

export const useStore = create<AppState>((set) => ({
  tasks: initialTasks,
  users: USERS,
  currentView: 'kanban',
  setView: (currentView) => set({ currentView }),
  updateTaskStatus: (taskId, status) => set((state) => ({
    tasks: state.tasks.map(t => t.id === taskId ? { ...t, status } : t)
  })),
  collabIndicators: [],
  setCollabIndicators: (collabIndicators) => set({ collabIndicators }),
  filterStatuses: [],
  filterPriorities: [],
  filterAssignees: [],
  filterDateRange: null,
  setFilters: (filters) => set((state) => ({ ...state, ...filters })),
  clearFilters: () => set({
    filterStatuses: [],
    filterPriorities: [],
    filterAssignees: [],
    filterDateRange: null,
  })
}));
