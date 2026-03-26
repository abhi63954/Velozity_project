import { Task } from '../../types';
import { KanbanColumn } from './KanbanColumn';
import { useDnD } from '../../hooks/useDnD';

const COLUMNS = ['To Do', 'In Progress', 'In Review', 'Done'] as const;

export const KanbanBoard = ({ tasks }: { tasks: Task[] }) => {
  const { 
    handlers, 
    draggedTaskId, 
    placeholderState,
    onPointerDown
  } = useDnD();

  return (
    <div 
      className="flex h-full w-full gap-4 p-6 overflow-x-auto bg-gray-50 bg-opacity-50 select-none"
      {...handlers}
    >
      {COLUMNS.map((status) => {
        const columnTasks = tasks.filter((t) => t.status === status);
        return (
          <KanbanColumn 
            key={status} 
            status={status} 
            tasks={columnTasks} 
            draggedTaskId={draggedTaskId}
            placeholderState={placeholderState}
            onPointerDown={onPointerDown}
          />
        );
      })}
    </div>
  );
};
