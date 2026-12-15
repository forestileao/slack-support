import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { scheduleDay, show } from "./schedule.mjs";

const address = "http://127.0.0.1:3000";
const styles = await readFile(new URL("./festival.css", import.meta.url));
const previewZones = new Map([
  ["UTC", "UTC"],
  ["America/Los_Angeles", "Los Angeles"],
]);
const festivalDays = ["2027-07-16", "2027-07-17"];
const weekday = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "UTC" });
const dateLabel = new Intl.DateTimeFormat("en-US", {
  month: "long", day: "numeric", timeZone: "UTC",
});

function renderDay(date, eventDay) {
  const calendarDate = new Date(date);
  const event = date === eventDay
    ? `<div class="event"><strong>${show.name}</strong><span>${show.stage}</span></div>`
    : '<p class="empty">No shows</p>';

  return `<section class="day" aria-label="${weekday.format(calendarDate)}">
    <h3>${weekday.format(calendarDate)}</h3>
    <time datetime="${date}">${dateLabel.format(calendarDate)}</time>
    ${event}
  </section>`;
}

function renderFestival(timeZone) {
  const ticketDate = new Date(show.date);
  const eventDay = scheduleDay(show.date, timeZone);
  const zoneLinks = [...previewZones].map(([zone, label]) => {
    const current = zone === timeZone ? ' aria-current="true"' : '';
    return `<a href="/?timeZone=${encodeURIComponent(zone)}"${current}>${label}</a>`;
  }).join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Side Stage Festival</title>
  <link rel="stylesheet" href="/festival.css">
</head>
<body>
  <main>
    <header class="festival-header"><h1>Side Stage<br>Festival</h1></header>
    <div class="festival-grid">
      <section class="ticket" aria-labelledby="ticket-title">
        <h2 id="ticket-title">Your ticket</h2>
        <div class="ticket-show">
          <p class="performer">${show.name}</p>
          <time datetime="${show.date}">${weekday.format(ticketDate)}, ${dateLabel.format(ticketDate)}</time>
        </div>
        <p class="ticket-details">${show.stage} <span>Doors at ${show.doors}</span></p>
      </section>
      <section class="schedule" aria-labelledby="schedule-title">
        <header class="schedule-header">
          <h2 id="schedule-title">Schedule</h2>
          <nav aria-label="Time zone preview">${zoneLinks}</nav>
        </header>
        <div class="days">${festivalDays.map((date) => renderDay(date, eventDay)).join("")}</div>
      </section>
    </div>
  </main>
</body>
</html>`;
}

createServer((request, response) => {
  const url = new URL(request.url, address);
  if (url.pathname === "/festival.css") {
    response.writeHead(200, { "Content-Type": "text/css; charset=utf-8" }).end(styles);
    return;
  }
  if (url.pathname !== "/") {
    response.writeHead(404).end();
    return;
  }
  const requestedZone = url.searchParams.get("timeZone");
  const timeZone = previewZones.has(requestedZone) ? requestedZone : "America/Los_Angeles";
  response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(renderFestival(timeZone));
}).listen(3000, "127.0.0.1", () => console.log(`Side Stage Festival is at ${address}`));
