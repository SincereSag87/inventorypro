const dateFormatter = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export function formatDate(iso: string): string {
  // Accepts either a plain "YYYY-MM-DD" date or a full ISO datetime
  // (e.g. Prisma's DateTime fields) and always reads the date part as
  // local calendar values, avoiding UTC-parse day-shift bugs.
  const datePart = iso.slice(0, 10)
  const [year, month, day] = datePart.split('-').map(Number)
  return dateFormatter.format(new Date(year, month - 1, day))
}
