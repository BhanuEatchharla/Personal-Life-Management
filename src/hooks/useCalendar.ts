'use client';

import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfDay,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { useCallback, useMemo, useState } from 'react';
import type { CalendarView, Task } from '@/types';
import { toDateKey } from '@/utils/date';

export const WEEKDAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** Month / week / day navigation and tasks grouped by due date. */
export function useCalendar(tasks: Task[], view: CalendarView) {
  const [selectedDate, setSelectedDate] = useState(() => startOfDay(new Date()));
  const [anchor, setAnchor] = useState(() => startOfMonth(new Date()));

  const monthDays = useMemo(
    () => eachDayOfInterval({ start: startOfWeek(startOfMonth(anchor)), end: endOfWeek(endOfMonth(anchor)) }),
    [anchor],
  );

  const weekDays = useMemo(
    () => eachDayOfInterval({ start: startOfWeek(selectedDate), end: endOfWeek(selectedDate) }),
    [selectedDate],
  );

  const tasksByDate = useMemo(() => {
    const map = new Map<string, Task[]>();
    for (const task of tasks) {
      if (!task.dueDate) continue;
      const list = map.get(task.dueDate);
      if (list) list.push(task);
      else map.set(task.dueDate, [task]);
    }
    return map;
  }, [tasks]);

  const getTasksForDate = useCallback((date: Date) => tasksByDate.get(toDateKey(date)) ?? [], [tasksByDate]);

  const selectDate = useCallback((date: Date) => {
    const day = startOfDay(date);
    setSelectedDate(day);
    setAnchor((current) => (isSameMonth(day, current) ? current : startOfMonth(day)));
  }, []);

  const step = useCallback(
    (direction: 1 | -1) => {
      if (view === 'month') {
        setAnchor((m) => addMonths(m, direction));
      } else {
        const next = view === 'week' ? addWeeks(selectedDate, direction) : addDays(selectedDate, direction);
        selectDate(next);
      }
    },
    [view, selectedDate, selectDate],
  );

  const goToToday = useCallback(() => selectDate(new Date()), [selectDate]);

  const goToMonth = useCallback(
    (year: number, month: number) => {
      const date = new Date(year, month, 1);
      setAnchor(date);
      setSelectedDate((current) => (isSameMonth(current, date) ? current : startOfDay(date)));
    },
    [],
  );

  const label =
    view === 'month'
      ? format(anchor, 'MMMM yyyy')
      : view === 'week'
        ? `${format(weekDays[0], 'MMM d')} – ${format(weekDays[6], 'MMM d, yyyy')}`
        : format(selectedDate, 'EEEE, MMM d, yyyy');

  return {
    anchor,
    label,
    monthDays,
    weekDays,
    selectedDate,
    selectDate,
    next: () => step(1),
    prev: () => step(-1),
    goToToday,
    goToMonth,
    getTasksForDate,
    isCurrentMonth: (date: Date) => isSameMonth(date, anchor),
  };
}
