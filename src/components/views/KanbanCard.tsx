import React from 'react';
import { Task } from '../../types';
import { useStore } from '../../store/useStore';
import { PriorityBadge } from '../ui/Badge';
import { Avatar } from '../ui/Avatar';
import { formatDueDateDisplay } from '../../utils/date';
import { CalendarDays, GripVertical } from 'lucide-react';


interface Props {
  task: Task;
  onPointerDown: (e: React.PointerEvent, taskId: string) => void;
}

export const KanbanCard = ({ task, onPointerDown }: Props) => {
  const { users, collabIndicators } = useStore();
  const assignee = task.assigneeId ? users.find(u => u.id === task.assigneeId) : null;
  const { label, isOverdue } = formatDueDateDisplay(task.dueDate);

  // Find users collaborating on this task
  const activeUsers = collabIndicators
    .filter(ind => ind.taskId === task.id)
    .map(ind => users.find(u => u.id === ind.userId))
    .filter(Boolean) as typeof users;

  return (
    <div 
      className="group relative flex flex-col gap-3 p-3 bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow active:shadow-lg cursor-grab active:cursor-grabbing transform transition-transform"
      data-kanban-card={task.id}
      id={`task-${task.id}`}
      onPointerDown={(e) => onPointerDown(e, task.id)}
    >
      <div className="flex justify-between items-start gap-2">
        <h4 className="font-medium text-sm text-gray-900 leading-snug line-clamp-2">
          {task.title}
        </h4>
        <button className="text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0 cursor-grab">
          <GripVertical className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex gap-2">
          <PriorityBadge priority={task.priority} />
        </div>

        <div className="flex -space-x-1.5 relative">
          {assignee ? (
            <Avatar name={assignee.name} color={assignee.color} className="w-6 h-6" />
          ) : (
            <div className="w-6 h-6 rounded-full bg-gray-100 border border-dashed border-gray-300 flex items-center justify-center text-[10px] text-gray-400">
              ?
            </div>
          )}
        </div>
      </div>

      <div className={`flex items-center gap-1 text-[11px] font-medium mt-1 ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
        <CalendarDays className="w-3.5 h-3.5" />
        <span>{label}</span>
      </div>
    </div>
  );
};
