import React from 'react';
import { cn } from '../../utils/cn';

interface AvatarProps {
  name: string;
  color: string;
  className?: string;
  title?: string;
}

export function Avatar({ name, color, className, title }: AvatarProps) {
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .substring(0, 2)
    .toUpperCase();

  return (
    <div 
      className={cn("flex items-center justify-center rounded-full text-white font-semibold text-xs", color, className)}
      title={title || name}
    >
      {initials}
    </div>
  );
}
