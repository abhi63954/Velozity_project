import React from 'react';
import { useStore } from '../../store/useStore';
import { LayoutGrid, List, Calendar } from 'lucide-react';
import { cn } from '../../utils/cn';
import { Avatar } from '../ui/Avatar';

export const Header = () => {
  const { currentView, setView, collabIndicators, users } = useStore();

  const activeUsers = users.filter(u => collabIndicators.some(c => c.userId === u.id));

  return (
    <header className="flex flex-col sm:flex-row items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
      <div className="flex items-center space-x-4 mb-4 sm:mb-0">
        <h1 className="text-xl font-bold text-gray-900">Project Tracker</h1>
        
        <div className="flex bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setView('kanban')}
            className={cn("px-3 py-1.5 flex items-center space-x-2 rounded-md text-sm font-medium transition-colors", currentView === 'kanban' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900')}
          >
            <LayoutGrid className="w-4 h-4" />
            <span>Kanban</span>
          </button>
          <button
            onClick={() => setView('list')}
            className={cn("px-3 py-1.5 flex items-center space-x-2 rounded-md text-sm font-medium transition-colors", currentView === 'list' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900')}
          >
            <List className="w-4 h-4" />
            <span>List</span>
          </button>
          <button
            onClick={() => setView('timeline')}
            className={cn("px-3 py-1.5 flex items-center space-x-2 rounded-md text-sm font-medium transition-colors", currentView === 'timeline' ? 'bg-white shadow-sm text-gray-900' : 'text-gray-500 hover:text-gray-900')}
          >
            <Calendar className="w-4 h-4" />
            <span>Timeline</span>
          </button>
        </div>
      </div>

      {activeUsers.length > 0 && (
        <div className="flex items-center space-x-3">
          <span className="text-sm text-gray-500">{activeUsers.length} people are viewing this board</span>
          <div className="flex -space-x-2">
            {activeUsers.map(user => (
              <Avatar
                key={user.id}
                name={user.name}
                color={user.color}
                className="w-8 h-8 border-2 border-white"
                title={`${user.name} is viewing`}
              />
            ))}
          </div>
        </div>
      )}
    </header>
  );
};
