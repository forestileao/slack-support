import assert from "node:assert/strict";
import test from "node:test";
import { scheduleDay, show } from "./schedule.mjs";

test("the UTC schedule shows the date printed on the ticket", () => {
  assert.equal(scheduleDay(show.date, "UTC"), "2027-07-17");
});
