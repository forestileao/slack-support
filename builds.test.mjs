import assert from "node:assert/strict";
import test from "node:test";
import { formatBuildTime } from "./builds.mjs";

test("the UTC view shows the runner's completion time", () => {
  assert.equal(formatBuildTime("2027-07-16T21:42:00Z"), "16 Jul 2027, 21:42");
});
