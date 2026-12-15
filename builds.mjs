export const builds = [
  { number: 42, branch: "main", status: "Passed", finishedAt: "2027-07-16T21:42:00Z" },
  { number: 41, branch: "fix/health-check", status: "Failed", finishedAt: "2027-07-16T20:18:00Z" },
];

export function formatBuildTime(finishedAt, timeZone = "UTC") {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(new Date(finishedAt));
}
