import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { startOfWeek, format, subWeeks, addWeeks } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Returns the Monday of the current week in YYYY-MM-DD format
export function getCurrentWeekMonday(date: Date = new Date()): string {
  return format(startOfWeek(date, { weekStartsOn: 1 }), "yyyy-MM-dd");
}

export function formatWeekLabel(dateString: string): string {
  if (!dateString) return "";
  const date = new Date(dateString);
  // Re-adjust for timezone to avoid off-by-one errors
  const userTimezoneOffset = date.getTimezoneOffset() * 60000;
  const localDate = new Date(date.getTime() + userTimezoneOffset);
  return format(localDate, "MMM d, yyyy");
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

export function getPreviousWeek(currentWeek: string): string {
  const date = new Date(currentWeek);
  const userTimezoneOffset = date.getTimezoneOffset() * 60000;
  const localDate = new Date(date.getTime() + userTimezoneOffset);
  return format(subWeeks(localDate, 1), "yyyy-MM-dd");
}

export function getNextWeek(currentWeek: string): string {
  const date = new Date(currentWeek);
  const userTimezoneOffset = date.getTimezoneOffset() * 60000;
  const localDate = new Date(date.getTime() + userTimezoneOffset);
  return format(addWeeks(localDate, 1), "yyyy-MM-dd");
}
