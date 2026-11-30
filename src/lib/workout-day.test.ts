import assert from "node:assert/strict";
import test from "node:test";
import { jiuJitsuDayUpdate, workoutDayUpdate } from "./workout-day";

test("the gym choice and the jiu-jitsu plan are saved through separate, strict inputs", () => {
  const day = "2026-11-30";
  assert.ok(workoutDayUpdate.safeParse({ day, routineId: null }).success);
  assert.equal(workoutDayUpdate.safeParse({ day, routineId: null, jiuJitsu: true }).success, false);
  assert.ok(jiuJitsuDayUpdate.safeParse({ day, planned: true }).success);
  for (const body of [{ day, planned: "yes" }, { day }, { day: "30/11/2026", planned: true }, { day, planned: true, routineId: 1 }]) {
    assert.equal(jiuJitsuDayUpdate.safeParse(body).success, false);
  }
});
