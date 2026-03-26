import React, { useRef, useEffect } from 'react';
import { Task, TaskPriority } from '../../types';
import { useStore } from '../../store/useStore';
import { parseDate } from '../../utils/date';
import { Avatar } from '../ui/Avatar';

const DAY_WIDTH = 40; // px
const ROW_HEIGHT = 48; // px

const PRIORITY_COLORS: Record<TaskPriority, string> = {
  Low: 'bg-slate-400',
  Medium: 'bg-blue-400',
  High: 'bg-orange-400',
  Critical: 'bg-red-500',
};

export const TimelineView = ({ tasks }: { tasks: Task[] }) => {
  const { users } = useStore();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrollLeft, setScrollLeft] = React.useState(0);

  // Generate days for the current month
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  startOfMonth.setHours(0, 0, 0, 0);
  
  const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
  endOfMonth.setHours(23, 59, 59, 999);
  
  const daysInMonth = endOfMonth.getDate();
  const days = Array.from({ length: daysInMonth }, (_, i) => {
    const d = new Date(startOfMonth);
    d.setDate(i + 1);
    return d;
  });

  // Sync scroll
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollLeft(e.currentTarget.scrollLeft);
  };

  // Scroll to today on mount
  useEffect(() => {
    if (scrollRef.current) {
      const todayIndex = today.getDate() - 1;
      const scrollPos = todayIndex * DAY_WIDTH - (window.innerWidth / 2) + 200;
      scrollRef.current.scrollLeft = Math.max(0, scrollPos);
    }
  }, []);

  const getTaskStyle = (task: Task) => {
    const due = parseDate(task.dueDate);
    due.setHours(23, 59, 59, 999);
    
    const start = task.startDate ? parseDate(task.startDate) : parseDate(task.dueDate);
    start.setHours(0, 0, 0, 0);

    const msPerDay = 1000 * 60 * 60 * 24;
    const startOffsetDays = (start.getTime() - startOfMonth.getTime()) / msPerDay;
    const endOffsetDays = (due.getTime() - startOfMonth.getTime()) / msPerDay;

    const durationDays = Math.max(1, endOffsetDays - startOffsetDays + 1);

    return {
      left: `${startOffsetDays * DAY_WIDTH}px`,
      width: `${durationDays * DAY_WIDTH}px`,
      opacity: task.status === 'Done' ? 0.6 : 1,
    };
  };

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-12 text-center text-gray-500">
        No tasks to display in the timeline.
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-white relative select-none">
      <div className="flex overflow-hidden relative border-b border-gray-200 shadow-sm shrink-0">
        <div className="w-64 shrink-0 bg-gray-50 border-r border-gray-200 z-20 flex items-center px-4 font-semibold text-sm text-gray-600">
          Task
        </div>
        <div 
          ref={scrollRef}
          className="flex-1 overflow-x-auto overflow-y-hidden custom-scrollbar" 
          onScroll={handleScroll}
          style={{ cursor: 'grab' }}
          onMouseDown={(e) => {
            const el = scrollRef.current;
            if (!el) return;
            const startX = e.pageX - el.offsetLeft;
            const scrollL = el.scrollLeft;
            const mouseMove = (ev: MouseEvent) => {
              const x = ev.pageX - el.offsetLeft;
              const walk = (startX - x) * 2;
              el.scrollLeft = scrollL + walk;
            };
            const mouseUp = () => {
              document.removeEventListener('mousemove', mouseMove);
              document.removeEventListener('mouseup', mouseUp);
            };
            document.addEventListener('mousemove', mouseMove);
            document.addEventListener('mouseup', mouseUp);
          }}
        >
          <div className="flex relative" style={{ width: `${daysInMonth * DAY_WIDTH}px` }}>
            {days.map((d, i) => {
              const isToday = d.toDateString() === today.toDateString();
              return (
                <div 
                  key={i} 
                  className={`shrink-0 border-r border-gray-100 flex flex-col items-center justify-center py-2 ${isToday ? 'bg-blue-50 text-blue-700 font-bold' : 'text-gray-500'}`}
                  style={{ width: `${DAY_WIDTH}px` }}
                >
                  <span className="text-[10px] uppercase tracking-wider">{d.toLocaleDateString('en-US', { weekday: 'short' }).charAt(0)}</span>
                  <span className="text-sm">{d.getDate()}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto overflow-x-hidden relative flex">
        <div className="w-64 shrink-0 border-r border-gray-200 bg-white z-20 shadow-[4px_0_10px_-4px_rgba(0,0,0,0.1)]">
          {tasks.map(task => {
            const assignee = task.assigneeId ? users.find(u => u.id === task.assigneeId) : null;
            return (
              <div 
                key={`label-${task.id}`}
                className="flex items-center justify-between px-4 border-b border-gray-100 group hover:bg-gray-50"
                style={{ height: `${ROW_HEIGHT}px` }}
              >
                <div className="flex flex-col truncate flex-1 min-w-0 pr-2">
                  <span className={`text-sm font-medium truncate ${task.status === 'Done' ? 'text-gray-400 line-through' : 'text-gray-900'}`} title={task.title}>{task.title}</span>
                </div>
                {assignee && <Avatar name={assignee.name} color={assignee.color} className="w-5 h-5 shrink-0" />}
              </div>
            );
          })}
        </div>

        <div className="flex-1 relative overflow-hidden bg-gray-50/30">
          <div 
            className="absolute inset-y-0 flex flex-col transition-transform duration-75"
            style={{ 
              width: `${daysInMonth * DAY_WIDTH}px`,
              transform: `translateX(-${scrollLeft}px)`
            }}
          >
            {/* Background Grid */}
            <div className="absolute inset-0 flex pointer-events-none">
              {days.map((_, i) => (
                <div key={`grid-${i}`} className="h-full border-r border-gray-100/50" style={{ width: `${DAY_WIDTH}px` }} />
              ))}
            </div>

            {/* Today Line */}
            <div className="absolute top-0 bottom-0 w-px bg-blue-500/30 z-10" style={{ left: `${(today.getDate() - 1 + 0.5) * DAY_WIDTH}px` }} />

            {tasks.map(task => {
              const style = getTaskStyle(task);
              const colorClass = task.status === 'Done' ? 'bg-gray-300' : PRIORITY_COLORS[task.priority];
              
              return (
                <div 
                  key={`timeline-${task.id}`}
                  className="relative w-full border-b border-gray-100 group flex items-center shrink-0"
                  style={{ height: `${ROW_HEIGHT}px` }}
                >
                  <div 
                    className={`absolute h-7 rounded-md shadow-sm flex items-center px-2 cursor-pointer transition-all hover:brightness-110 z-0 ${colorClass}`}
                    style={style}
                    title={`${task.title} (${task.startDate || task.dueDate} - ${task.dueDate})`}
                  >
                    <span className="text-[10px] font-bold text-white truncate drop-shadow-sm">
                      {task.status === 'Done' && '✓ '}{task.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
