import { Task, TaskPriority, TaskStatus, User } from '../types';

export const USERS: User[] = [
  { id: 'u1', name: 'Alice Smith', color: 'bg-red-500' },
  { id: 'u2', name: 'Bob Johnson', color: 'bg-blue-500' },
  { id: 'u3', name: 'Charlie Davis', color: 'bg-green-500' },
  { id: 'u4', name: 'Diana Prince', color: 'bg-purple-500' },
  { id: 'u5', name: 'Evan Wright', color: 'bg-yellow-500' },
  { id: 'u6', name: 'Fiona Gallagher', color: 'bg-pink-500' },
];

const STATUSES: TaskStatus[] = ['To Do', 'In Progress', 'In Review', 'Done'];
const PRIORITIES: TaskPriority[] = ['Low', 'Medium', 'High', 'Critical'];

const ADJECTIVES = ['Update', 'Refactor', 'Fix', 'Implement', 'Design', 'Review', 'Test', 'Deploy', 'Optimize'];
const NOUNS = ['Dashboard', 'API', 'Database', 'Auth', 'UI Components', 'Payment Gateway', 'Search', 'Analytics', 'Cache'];

const getRandomEl = <T>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
const randomInt = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min;

export const generateTasks = (count: number): Task[] => {
  const tasks: Task[] = [];
  const today = new Date();

  for (let i = 0; i < count; i++) {
    const status = getRandomEl(STATUSES);
    const priority = getRandomEl(PRIORITIES);
    const assigneeId = Math.random() > 0.1 ? getRandomEl(USERS).id : null;
    
    // Some overdue, some due soon, some due way in the future
    const offsetDays = randomInt(-15, 30);
    const dueDate = new Date();
    dueDate.setDate(today.getDate() + offsetDays);

    // Some missing start dates
    let startDate: string | null = null;
    if (Math.random() > 0.2) {
      const startOffset = randomInt(-30, offsetDays - 1);
      const start = new Date();
      start.setDate(today.getDate() + startOffset);
      startDate = start.toISOString().split('T')[0];
    }

    const title = `${getRandomEl(ADJECTIVES)} ${getRandomEl(NOUNS)} ${randomInt(1, 100)}`;

    tasks.push({
      id: `task-${i + 1}`,
      title,
      status,
      priority,
      assigneeId,
      startDate,
      dueDate: dueDate.toISOString().split('T')[0],
    });
  }

  return tasks;
};
