import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import test from "node:test";
import { fileURLToPath } from "node:url";

test("build history renders completion times in the selected zone", async (t) => {
  const server = spawn(process.execPath, [fileURLToPath(new URL("./demo.mjs", import.meta.url))], {
    stdio: ["ignore", "pipe", "pipe"],
  });
  let errors = "";
  server.stderr.setEncoding("utf8").on("data", (data) => { errors += data; });
  const exited = once(server, "exit");
  t.after(async () => {
    server.kill();
    await exited;
  });
  await Promise.race([
    once(server.stdout, "data", { signal: AbortSignal.timeout(5000) }),
    exited.then(([code]) => { throw new Error(`Demo exited before startup (${code}): ${errors}`); }),
  ]);

  for (const [route, zone, label, completionTimes] of [
    ["/?timeZone=UTC", "UTC", "UTC", ["21:42", "20:18"]],
    ["/?timeZone=America%2FLos_Angeles", "America/Los_Angeles", "Los Angeles", ["14:42", "13:18"]],
    ["/", "America/Los_Angeles", "Los Angeles", ["14:42", "13:18"]],
    ["/?timeZone=unsupported", "America/Los_Angeles", "Los Angeles", ["14:42", "13:18"]],
  ]) {
    await t.test(route, async () => {
      const response = await fetch(`http://127.0.0.1:3000${route}`, { signal: AbortSignal.timeout(5000) });
      assert.equal(response.status, 200);
      const html = await response.text();
      assert.ok(html.includes(`<a href="/?timeZone=${encodeURIComponent(zone)}" aria-current="true">${label}</a>`));
      assert.equal((html.match(/aria-current="true"/g) ?? []).length, 1);
      const rows = [...html.matchAll(/<tr>\s*<th scope="row">#(\d+)<\/th>[\s\S]*?<time datetime="([^"]+)">([^<]+)<\/time>/g)];
      assert.deepEqual(rows.map(([, number, instant, time]) => [number, instant, time]), [
        ["42", "2027-07-16T21:42:00Z", `16 Jul 2027, ${completionTimes[0]}`],
        ["41", "2027-07-16T20:18:00Z", `16 Jul 2027, ${completionTimes[1]}`],
      ]);
    });
  }
});
