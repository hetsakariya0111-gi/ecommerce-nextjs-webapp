// All ranges use the server's local time zone. Weeks start on Monday.

export interface DateRange {
  from: Date;
  to: Date;
}

export function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function startOfWeek(date: Date): Date {
  const copy = startOfDay(date);
  const day = copy.getDay(); // 0 = Sunday
  const daysSinceMonday = (day + 6) % 7;
  copy.setDate(copy.getDate() - daysSinceMonday);
  return copy;
}

export function todayRange(now: Date = new Date()): DateRange {
  return { from: startOfDay(now), to: now };
}

export function yesterdayRange(now: Date = new Date()): DateRange {
  const today = startOfDay(now);
  const from = new Date(today);
  from.setDate(from.getDate() - 1);
  return { from, to: today };
}

export function thisWeekRange(now: Date = new Date()): DateRange {
  return { from: startOfWeek(now), to: now };
}

export function lastWeekRange(now: Date = new Date()): DateRange {
  const monday = startOfWeek(now);
  const from = new Date(monday);
  from.setDate(from.getDate() - 7);
  return { from, to: monday };
}

export function thisMonthRange(now: Date = new Date()): DateRange {
  const from = startOfDay(now);
  from.setDate(1);
  return { from, to: now };
}

// Last `days` calendar days including today - used for the 7-day chart.
export function lastNDaysRange(days: number, now: Date = new Date()): DateRange {
  const from = startOfDay(now);
  from.setDate(from.getDate() - (days - 1));
  return { from, to: now };
}
