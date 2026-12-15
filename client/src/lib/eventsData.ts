export interface EventItem {
  id: string | number;
  slug?: string;
  title: string; // e.g. "ഫിഫ ലോകകപ്പ് ഗോൾ ടൂർ | July 2026"
  image: string;
}

export const EVENTS_PAGE_SIZE = 9;

const sample = (id: number): EventItem => ({
  id,
  title: "ഫിഫ ലോകകപ്പ് ഗോൾ ടൂർ | July 2026",
  image: "/events/goal-tour.jpg",
});

// Sample data only. In production your API returns just the requested page plus the total count.
export const allEvents: EventItem[] = Array.from({ length: 27 }, (_, i) => sample(i + 1));

export function getEventsPage(page: number, pageSize = EVENTS_PAGE_SIZE) {
  const start = (page - 1) * pageSize;
  return {
    items: allEvents.slice(start, start + pageSize),
    total: allEvents.length,
  };
}