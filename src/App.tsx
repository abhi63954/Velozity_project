import { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Filters } from './components/filters/Filters';
import { KanbanBoard } from './components/views/KanbanBoard';
import { ListView } from './components/views/ListView';
import { TimelineView } from './components/views/TimelineView';
import { CollabLayer } from './components/views/CollabLayer';
import { useStore } from './store/useStore';
import { useUrlFilters } from './hooks/useUrlFilters';

function App() {
  const { currentView, tasks, filterStatuses, filterPriorities, filterAssignees, filterDateRange, users, setCollabIndicators } = useStore();

  useUrlFilters();

  // Simulate collaboration
  useEffect(() => {
    const interval = setInterval(() => {
      // Pick 2-4 random users
      const numSimUsers = Math.floor(Math.random() * 3) + 2;
      const activeUsers = [...users].sort(() => 0.5 - Math.random()).slice(0, numSimUsers);
      
      const newIndicators = activeUsers.map(user => {
        // Pick random task
        const randomTask = tasks[Math.floor(Math.random() * tasks.length)];
        return { userId: user.id, taskId: randomTask.id };
      });

      setCollabIndicators(newIndicators);
    }, 4000);

    return () => clearInterval(interval);
  }, [tasks, users, setCollabIndicators]);

  // Apply Filters
  const filteredTasks = tasks.filter(task => {
    if (filterStatuses.length > 0 && !filterStatuses.includes(task.status)) return false;
    if (filterPriorities.length > 0 && !filterPriorities.includes(task.priority)) return false;
    if (filterAssignees.length > 0) {
      if (task.assigneeId === null) {
        if (!filterAssignees.includes('unassigned')) return false;
      } else {
        if (!filterAssignees.includes(task.assigneeId)) return false;
      }
    }
    if (filterDateRange) {
      if (!task.dueDate) return false;
      const tDate = new Date(task.dueDate).getTime();
      const fromD = new Date(filterDateRange.from).getTime();
      const toD = new Date(filterDateRange.to).getTime();
      if (tDate < fromD || tDate > toD) return false;
    }
    return true;
  });

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-50">
      <Header />
      <div className="flex-1 overflow-hidden flex flex-col">
        <Filters />
        <main className="flex-1 overflow-auto relative rounded-tl-xl border-t border-l border-gray-200 bg-white">
          <CollabLayer />
          {currentView === 'kanban' && <KanbanBoard tasks={filteredTasks} />}
          {currentView === 'list' && <ListView tasks={filteredTasks} />}
          {currentView === 'timeline' && <TimelineView tasks={filteredTasks} />}
        </main>
      </div>
    </div>
  );
}

export default App;
