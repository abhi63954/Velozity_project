export const formatDate = (dateStr: string) => {
  const [y, m, d] = dateStr.split('-');
  return `${m}/${d}/${y.slice(2)}`;
};

export const parseDate = (dateStr: string) => {
  if (!dateStr) return new Date();
  const [y, m, d] = dateStr.split('-');
  return new Date(Number(y), Number(m) - 1, Number(d));
};

export const getDaysDiff = (d1: Date, d2: Date) => {
  const diffTime = d1.getTime() - d2.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const formatDueDateDisplay = (dueDateStr: string): { label: string; isOverdue: boolean } => {
  if (!dueDateStr) return { label: '', isOverdue: false };
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [y, m, d] = dueDateStr.split('-');
  const dueDate = new Date(Number(y), Number(m) - 1, Number(d));
  dueDate.setHours(0, 0, 0, 0);

  const diffDays = getDaysDiff(today, dueDate);

  if (diffDays === 0) {
    return { label: 'Due Today', isOverdue: false };
  } else if (diffDays > 0) {
    if (diffDays > 7) {
      return { label: `${diffDays} days overdue`, isOverdue: true };
    }
    return { label: formatDate(dueDateStr), isOverdue: true };
  } else {
    // Future date
    return { label: formatDate(dueDateStr), isOverdue: false };
  }
};
