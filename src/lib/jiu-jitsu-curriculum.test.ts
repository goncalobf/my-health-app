import assert from "node:assert/strict";
import { test } from "node:test";
import {
  filterJiuJitsuTechniques,
  findJiuJitsuTechnique,
  jiuJitsuCategories,
  jiuJitsuCoachQuestion,
  jiuJitsuDemonstration,
  jiuJitsuFilterQuery,
  jiuJitsuLevels,
  jiuJitsuTechniqueBrief,
  jiuJitsuTechniques,
  parseJiuJitsuFilters,
} from "./jiu-jitsu-curriculum";

test("each technique has a unique ID and a credited demo for every format it lists", () => {
  assert.equal(new Set(jiuJitsuTechniques.map(({ id }) => id)).size, jiuJitsuTechniques.length);
  for (const technique of jiuJitsuTechniques) {
    const { id, format, demonstrations } = technique;
    if (format !== "both") assert.deepEqual(Object.keys(demonstrations), [format], id);
    for (const listed of format === "both" ? ["gi", "no-gi"] as const : [format]) {
      assert.ok(jiuJitsuDemonstration(technique, listed), `${id} ${listed}`);
    }
    for (const demo of Object.values(demonstrations)) {
      assert.match(demo.videoId, /^[A-Za-z0-9_-]{11}$/, id);
      assert.ok(demo.credit.trim(), id);
      if (demo.startSeconds !== undefined) {
        assert.ok(Number.isInteger(demo.startSeconds) && demo.startSeconds > 0, id);
      }
    }
  }
});

test("each format covers every skill area at Beginner and every mat area at each later level", () => {
  const matAreas = jiuJitsuCategories.filter((category) => category !== "Movement & standing");
  for (const format of ["gi", "no-gi"] as const) {
    for (const level of Object.keys(jiuJitsuLevels) as (keyof typeof jiuJitsuLevels)[]) {
      const covered = new Set(filterJiuJitsuTechniques({ format, level }).map(({ category }) => category));
      for (const category of level === "Beginner" ? jiuJitsuCategories : matAreas) {
        assert.ok(covered.has(category), `${format} ${level} ${category}`);
      }
    }
  }
});

test("shared fundamentals appear in both formats and reuse the one demonstration", () => {
  for (const id of ["back-breakfall", "side-breakfall", "hip-escape", "upa", "hip-bump-sweep", "scarf-hold-escape"]) {
    assert.ok(findJiuJitsuTechnique(id, "gi"), id);
    assert.ok(findJiuJitsuTechnique(id, "no-gi"), id);
  }
  const upa = findJiuJitsuTechnique("upa", "no-gi")!;
  assert.equal(jiuJitsuDemonstration(upa, "no-gi")?.format, "gi");
  assert.equal(jiuJitsuDemonstration(upa, "gi")?.format, "gi");
});

test("search combines skill area, practice level, and format and accepts alternate punctuation", () => {
  const filters = { format: "gi", level: "Intermediate", category: "Guard", search: "  SPIDER-guard  " } as const;
  assert.deepEqual(filterJiuJitsuTechniques(filters).map(({ id }) => id), ["spider-guard"]);
  assert.deepEqual(filterJiuJitsuTechniques({ ...filters, format: "no-gi" }), []);
  assert.deepEqual(filterJiuJitsuTechniques({ ...filters, category: "Passing" }), []);
  assert.deepEqual(filterJiuJitsuTechniques({ ...filters, level: "Advanced" }), []);
  assert.deepEqual(
    filterJiuJitsuTechniques({ format: "no-gi", search: "single leg x" }).map(({ id }) => id),
    ["single-leg-x-sweep"],
  );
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
  assert.equal(jiuJitsuCoachQuestion("spider-guard", "no-gi"), "");
});

test("library filters round-trip through the URL and reject unknown values", () => {
  const filters = { format: "no-gi", level: "Advanced", category: "Top control", search: "turtle" } as const;
  const query = jiuJitsuFilterQuery(filters);
  assert.deepEqual(parseJiuJitsuFilters(Object.fromEntries(new URLSearchParams(query))), filters);
  assert.equal(jiuJitsuFilterQuery({ format: "gi", level: "All", category: "All", search: "" }), "");
  assert.deepEqual(
    parseJiuJitsuFilters({ format: ["no-gi"], level: "toString", area: "Takedowns", q: "x".repeat(200) }),
    { format: "gi", level: "All", category: "All", search: "x".repeat(80) },
  );
});

test("Coach receives the library card only for a technique listed in that format", () => {
  const brief = jiuJitsuTechniqueBrief("upa", "no-gi");
  assert.match(brief ?? "", /^\*\*Bridge-and-roll escape \(upa\)\*\* \(No-Gi, Beginner, Escapes & defense;/);
  assert.match(brief ?? "", /- Partner drill: /);
  assert.equal(jiuJitsuTechniqueBrief("spider-guard", "no-gi"), null);
  assert.equal(jiuJitsuTechniqueBrief("upa", "both"), null);
  assert.equal(jiuJitsuTechniqueBrief(["upa"], "gi"), null);
});
