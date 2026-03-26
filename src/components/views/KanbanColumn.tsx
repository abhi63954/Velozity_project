import React from 'react';
import { Task, TaskStatus } from '../../types';
import { KanbanCard } from './KanbanCard';

interface Props {
  status: TaskStatus;
  tasks: Task[];
  draggedTaskId: string | null;
  placeholderState: { status: TaskStatus | null; height: number; index: number };
  onPointerDown: (e: React.PointerEvent, taskId: string) => void;
}

export const KanbanColumn = ({ status, tasks, draggedTaskId, placeholderState, onPointerDown }: Props) => {
  const isHovered = placeholderState.status === status;
  
  return (
    <div 
      className={`flex flex-col w-80 min-w-[320px] max-h-full bg-gray-100/80 rounded-lg shrink-0 transition-colors ${isHovered ? 'bg-blue-50/80 ring-2 ring-blue-400' : ''}`}
      data-kanban-col={status}
    >
      <div className="flex items-center justify-between p-3 border-b border-gray-200">
        <h3 className="font-semibold text-gray-700">{status}</h3>
        <span className="bg-white text-gray-500 px-2 py-0.5 rounded-full text-xs font-medium">
          {tasks.length}
        </span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-3 flex flex-col gap-3 min-h-[100px]">
        {tasks.length === 0 && !isHovered && (
          <div className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 text-sm">
            No tasks yet
          </div>
        )}

        {tasks.map((task) => (
          <React.Fragment key={task.id}>
            {task.id === draggedTaskId ? (
              <div 
                className="rounded-lg bg-gray-200 border-2 border-dashed border-gray-300 transition-all"
                style={{ height: placeholderState.height, display: isHovered ? 'none' : 'block' }}
              />
            ) : (
              <KanbanCard task={task} onPointerDown={onPointerDown} />
            )}
          </React.Fragment>
        ))}

        {isHovered && (
          <div 
            className="rounded-lg bg-blue-50 border-2 border-dashed border-blue-300 transition-all shrink-0"
            style={{ height: placeholderState.height }}
          />
        )}
      </div>
    </div>
  );
};
