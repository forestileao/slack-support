export const show = {
  name: "Neon Orchard",
  date: "2027-07-17",
  stage: "Warehouse Stage",
  doors: "8 PM",
};

export function scheduleDay(date, timeZone) {
  const formatter = new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone,
  });
  const parts = formatter.formatToParts(new Date(date));
  const { year, month, day } = Object.fromEntries(parts.map(({ type, value }) => [type, value]));
  return `${year}-${month}-${day}`;
}
