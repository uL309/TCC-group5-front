/**
 * Utility function to format hours into a readable string format
 * @param hours - Number of hours (can be decimal)
 * @returns Formatted string like "5h", "5h 30m", etc.
 */
export function formatTime(hours: number): string {
  if (!hours || hours === 0) return '0h';
  const h = Math.floor(hours);
  const m = Math.round((hours - h) * 60);
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

