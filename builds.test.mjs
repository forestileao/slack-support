import assert from "node:assert/strict";
import test from "node:test";
import { formatBuildTime } from "./builds.mjs";

test("the UTC view shows the runner's completion time", () => {
  assert.equal(formatBuildTime("2027-07-16T21:42:00Z"), "16 Jul 2027, 21:42");
});

test("an explicit UTC selection shows the UTC completion time", () => {
  assert.equal(formatBuildTime("2027-07-16T21:42:00Z", "UTC"), "16 Jul 2027, 21:42");
});

test("Los Angeles completion times follow daylight saving time", () => {
  assert.equal(formatBuildTime("2027-07-16T21:42:00Z", "America/Los_Angeles"), "16 Jul 2027, 14:42");
  assert.equal(formatBuildTime("2027-01-16T21:42:00Z", "America/Los_Angeles"), "16 Jan 2027, 13:42");
});
