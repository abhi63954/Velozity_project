import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Task, TaskPriority, TaskStatus } from '../../types';
import { useStore } from '../../store/useStore';
import { PriorityBadge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { formatDueDateDisplay } from '../../utils/date';
import { ArrowDown, ArrowUp } from 'lucide-react';

const ROW_HEIGHT = 48; // px
const OVERSCAN = 5; // buffer rows

type SortField = 'title' | 'priority' | 'dueDate';
type SortDirection = 'asc' | 'desc';

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
};

export const ListView = ({ tasks }: { tasks: Task[] }) => {
  const { users, updateTaskStatus } = useStore();
  
  const [sortField, setSortField] = useState<SortField>('dueDate');
  const [sortDir, setSortDir] = useState<SortDirection>('asc');

  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (containerRef.current) {
        setScrollTop(containerRef.current.scrollTop);
      }
    };
    const node = containerRef.current;
    if (node) {
      node.addEventListener('scroll', handleScroll, { passive: true });
    }
    return () => node?.removeEventListener('scroll', handleScroll);
  }, []);

  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      let cmp = 0;
      if (sortField === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else if (sortField === 'priority') {
        cmp = PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]; // Descending by default for higher priority
      } else if (sortField === 'dueDate') {
        const da = a.dueDate ? new Date(a.dueDate).getTime() : Infinity;
        const db = b.dueDate ? new Date(b.dueDate).getTime() : Infinity;
        cmp = da - db;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [tasks, sortField, sortDir]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const currentHeight = containerRef.current?.clientHeight || 800;
  
  const startIndex = Math.max(0, Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN);
  const endIndex = Math.min(
    sortedTasks.length,
    Math.floor((scrollTop + currentHeight) / ROW_HEIGHT) + OVERSCAN
  );

  const visibleTasks = sortedTasks.slice(startIndex, endIndex);

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) return <span className="w-4 h-4 inline-block"></span>;
    return sortDir === 'asc' ? <ArrowUp className="w-4 h-4 text-blue-600" /> : <ArrowDown className="w-4 h-4 text-blue-600" />;
  };

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center h-full">
        <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
          <svg className="w-12 h-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">No tasks found</h3>
        <p className="text-gray-500 max-w-sm mb-4">We couldn't find any tasks matching your current filters. Try adjusting them or clear all filters.</p>
        <button 
          onClick={() => useStore.getState().clearFilters()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors"
        >
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header Row */}
      <div className="flex items-center px-6 py-3 border-b border-gray-200 bg-gray-50 text-xs font-semibold text-gray-500 uppercase tracking-wider shrink-0 shadow-sm z-10">
        <div 
          className="flex-1 min-w-[300px] flex items-center gap-1 cursor-pointer hover:text-gray-700 select-none"
          onClick={() => handleSort('title')}
        >
          Title {renderSortIcon('title')}
        </div>
        <div className="w-40 flex items-center">Status</div>
        <div 
          className="w-32 flex items-center gap-1 cursor-pointer hover:text-gray-700 select-none"
          onClick={() => handleSort('priority')}
        >
          Priority {renderSortIcon('priority')}
        </div>
        <div className="w-40 flex items-center">Assignee</div>
        <div 
          className="w-40 flex items-center gap-1 cursor-pointer hover:text-gray-700 select-none"
          onClick={() => handleSort('dueDate')}
        >
          Due Date {renderSortIcon('dueDate')}
        </div>
      </div>

      {/* Virtual Scroll Container */}
      <div 
        ref={containerRef}
        className="flex-1 overflow-auto relative"
      >
        <div style={{ height: `${sortedTasks.length * ROW_HEIGHT}px`, position: 'relative' }}>
          {visibleTasks.map((task, idx) => {
            const absoluteIndex = startIndex + idx;
            const topPosition = absoluteIndex * ROW_HEIGHT;
            const assignee = task.assigneeId ? users.find(u => u.id === task.assigneeId) : null;
            const { label, isOverdue } = formatDueDateDisplay(task.dueDate);

            return (
              <div 
                key={task.id}
                className="absolute w-full px-6 flex items-center border-b border-gray-100 hover:bg-gray-50 bg-white transition-colors"
                style={{ 
                  height: `${ROW_HEIGHT}px`,
                  top: 0,
                  transform: `translateY(${topPosition}px)`
                }}
              >
                <div className="flex-1 min-w-[300px] font-medium text-gray-900 truncate pr-4">
                  {task.title}
                </div>
                
                <div className="w-40 flex items-center">
                  <select 
                    className="text-sm bg-transparent border-none p-1 -ml-1 text-gray-700 hover:bg-gray-200 rounded cursor-pointer font-medium focus:ring-0"
                    value={task.status}
                    onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                  >
                    <option value="To Do">To Do</option>
                    <option value="In Progress">In Progress</option>
                    <option value="In Review">In Review</option>
                    <option value="Done">Done</option>
                  </select>
                </div>

                <div className="w-32 flex items-center">
                  <PriorityBadge priority={task.priority} />
                </div>

                <div className="w-40 flex items-center gap-2">
                  {assignee ? (
                    <>
                      <Avatar name={assignee.name} color={assignee.color} className="w-6 h-6" />
                      <span className="text-sm text-gray-600 truncate">{assignee.name}</span>
                    </>
                  ) : (
                    <span className="text-sm text-gray-400 italic">Unassigned</span>
                  )}
                </div>

                <div className={`w-40 flex items-center text-sm font-medium ${isOverdue ? 'text-red-600' : 'text-gray-600'}`}>
                  {label}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
