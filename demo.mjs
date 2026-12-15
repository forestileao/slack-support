import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { builds, formatBuildTime } from "./builds.mjs";

const address = "http://127.0.0.1:3000";
const styles = await readFile(new URL("./dashboard.css", import.meta.url));
const timeZones = new Map([
  ["UTC", "UTC"],
  ["America/Los_Angeles", "Los Angeles"],
]);

function renderBuild({ number, branch, status, finishedAt }, timeZone) {
  return `<tr>
    <th scope="row">#${number}</th>
    <td><code>${branch}</code></td>
    <td><span class="status ${status.toLowerCase()}">${status}</span></td>
    <td><time datetime="${finishedAt}">${formatBuildTime(finishedAt, timeZone)}</time></td>
  </tr>`;
}

function renderDashboard(timeZone) {
  const zoneLinks = [...timeZones].map(([zone, label]) => {
    const current = zone === timeZone ? ' aria-current="true"' : "";
    return `<a href="/?timeZone=${encodeURIComponent(zone)}"${current}>${label}</a>`;
  }).join("");

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Build history · Build Desk</title>
  <link rel="stylesheet" href="/dashboard.css">
</head>
<body>
  <header class="app-header"><div class="container">Build Desk</div></header>
  <main class="container">
    <header class="page-header">
      <div><h1>Build history</h1><p>api-server</p></div>
      <div class="zone-picker">
        <span id="time-zone-label">Time zone</span>
        <nav aria-labelledby="time-zone-label">${zoneLinks}</nav>
      </div>
    </header>
    <div class="table-scroll" tabindex="0" role="region" aria-label="Builds">
      <table aria-label="Build history for api-server">
        <thead><tr>
          <th scope="col">Build</th>
          <th scope="col">Branch</th>
          <th scope="col">Status</th>
          <th scope="col">Finished</th>
        </tr></thead>
        <tbody>${builds.map((build) => renderBuild(build, timeZone)).join("")}</tbody>
      </table>
    </div>
  </main>
</body>
</html>`;
}

createServer((request, response) => {
  const url = new URL(request.url, address);
  if (url.pathname === "/dashboard.css") {
    response.writeHead(200, { "Content-Type": "text/css; charset=utf-8" }).end(styles);
    return;
  }
  if (url.pathname !== "/") {
    response.writeHead(404).end();
    return;
  }
  const requestedZone = url.searchParams.get("timeZone");
  const timeZone = timeZones.has(requestedZone) ? requestedZone : "America/Los_Angeles";
  response.writeHead(200, { "Content-Type": "text/html; charset=utf-8" }).end(renderDashboard(timeZone));
}).listen(3000, "127.0.0.1", () => console.log(`Build Desk is at ${address}`));
