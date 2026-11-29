import assert from "node:assert/strict";
import { test } from "node:test";
import {
  filterJiuJitsuTechniques,
  jiuJitsuCategories,
  jiuJitsuCoachQuestion,
  jiuJitsuLevels,
  jiuJitsuTechniques,
} from "./jiu-jitsu-curriculum";

test("each technique has a unique ID and a credited demo for each listed format", () => {
  assert.equal(new Set(jiuJitsuTechniques.map(({ id }) => id)).size, jiuJitsuTechniques.length);
  for (const { id, format, demonstrations } of jiuJitsuTechniques) {
    const expected = format === "both" ? ["gi", "no-gi"] : [format];
    assert.deepEqual(Object.keys(demonstrations).sort(), expected, id);
    for (const demo of Object.values(demonstrations)) {
      assert.match(demo.videoId, /^[A-Za-z0-9_-]{11}$/, id);
      assert.ok(demo.credit.trim(), id);
      if (demo.startSeconds !== undefined) {
        assert.ok(Number.isInteger(demo.startSeconds) && demo.startSeconds > 0, id);
      }
    }
  }
});

test("both formats have techniques available at every practice level and in every skill area", () => {
  for (const format of ["gi", "no-gi"] as const) {
    const results = filterJiuJitsuTechniques({ format });
    assert.deepEqual(new Set(results.map(({ level }) => level)), new Set(Object.keys(jiuJitsuLevels)));
    assert.deepEqual(new Set(results.map(({ category }) => category)), new Set(jiuJitsuCategories));
  }
});

test("search combines skill area, practice level, and format and accepts alternate punctuation", () => {
  const filters = { format: "gi", level: "Intermediate", category: "Sweeps", search: "  SINGLE LEG X  " } as const;
  assert.deepEqual(filterJiuJitsuTechniques(filters).map(({ id }) => id), ["single-leg-x-sweep"]);
  assert.deepEqual(filterJiuJitsuTechniques({ ...filters, format: "no-gi" }), []);
  assert.deepEqual(filterJiuJitsuTechniques({ ...filters, category: "Passing" }), []);
  assert.deepEqual(filterJiuJitsuTechniques({ ...filters, level: "Advanced" }), []);
  assert.deepEqual(
    filterJiuJitsuTechniques({ format: "no-gi", search: "kipping mount" }).map(({ id }) => id),
    ["kipping-mount-escape"],
  );
});

test("Coach drafts support added techniques and require their matching format", () => {
  assert.equal(
    jiuJitsuCoachQuestion("scarf-hold-escape", "no-gi"),
    "How should I practice scarf-hold escape in No-Gi at the intermediate level?",
  );
  assert.equal(jiuJitsuCoachQuestion("scarf-hold-escape", "gi"), "");
});
