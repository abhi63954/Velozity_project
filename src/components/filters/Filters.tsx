import React from 'react';
import { useStore } from '../../store/useStore';
import { TaskStatus, TaskPriority } from '../../types';

export const Filters = () => {
  const { 
    filterStatuses, filterPriorities, filterAssignees, filterDateRange,
    setFilters, clearFilters, users 
  } = useStore();

  const STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'In Review', 'Done'];
  const PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High', 'Critical'];

  const hasActiveFilters = filterStatuses.length > 0 || filterPriorities.length > 0 || filterAssignees.length > 0 || filterDateRange !== null;

  return (
    <div className="bg-white px-6 py-3 border-b flex flex-wrap gap-4 items-center mb-0">
      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-500">Status:</span>
        <select 
          className="border rounded text-sm px-2 py-1"
          multiple
          size={1}
          value={filterStatuses}
          onChange={(e) => {
            const opts = Array.from(e.target.selectedOptions, option => option.value);
            setFilters({ filterStatuses: opts });
          }}
        >
          {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-500">Priority:</span>
        <select 
          className="border rounded text-sm px-2 py-1"
          multiple
          size={1}
          value={filterPriorities}
          onChange={(e) => {
            const opts = Array.from(e.target.selectedOptions, option => option.value);
            setFilters({ filterPriorities: opts });
          }}
        >
          {PRIORITIES.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
      </div>

      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-500">Assignee:</span>
        <select 
          className="border rounded text-sm px-2 py-1"
          multiple
          size={1}
          value={filterAssignees}
          onChange={(e) => {
            const opts = Array.from(e.target.selectedOptions, option => option.value);
            setFilters({ filterAssignees: opts });
          }}
        >
          <option value="unassigned">Unassigned</option>
          {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </div>

      <div className="flex items-center space-x-2">
        <span className="text-sm font-medium text-gray-500">Dates:</span>
        <input 
          type="date" 
          className="border rounded text-sm px-2 py-1"
          value={filterDateRange?.from || ''}
          onChange={e => setFilters({ 
            filterDateRange: { 
              from: e.target.value, 
              to: filterDateRange?.to || e.target.value 
            } 
          })}
        />
        <span>-</span>
        <input 
          type="date" 
          className="border rounded text-sm px-2 py-1"
          value={filterDateRange?.to || ''}
          onChange={e => setFilters({ 
            filterDateRange: { 
              from: filterDateRange?.from || e.target.value, 
              to: e.target.value 
            } 
          })}
        />
      </div>

      {hasActiveFilters && (
        <button 
          onClick={clearFilters}
          className="ml-auto text-sm text-red-600 hover:text-red-800 font-medium px-3 py-1 rounded"
        >
          Clear all filters
        </button>
      )}
    </div>
  );
};
