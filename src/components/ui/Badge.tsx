import React from 'react';
import { TaskPriority, TaskStatus } from '../../types';
import { cn } from '../../utils/cn';

export const PriorityBadge = ({ priority, className }: { priority: TaskPriority; className?: string }) => {
  const colors = {
    Low: 'bg-slate-100 text-slate-700 border-slate-200',
    Medium: 'bg-blue-100 text-blue-700 border-blue-200',
    High: 'bg-orange-100 text-orange-700 border-orange-200',
    Critical: 'bg-red-100 text-red-700 border-red-200',
  };

  return (
    <span className={cn("inline-flex h-5 items-center rounded px-2 text-[10px] font-medium border", colors[priority], className)}>
      {priority}
    </span>
  );
};

export const StatusBadge = ({ status, className }: { status: TaskStatus; className?: string }) => {
  return (
    <span className={cn("inline-flex h-5 items-center rounded-full px-2.5 text-[10px] font-medium bg-gray-100 text-gray-800", className)}>
      {status}
    </span>
  );
};
