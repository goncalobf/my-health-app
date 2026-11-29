import { z } from "zod";
import { jiuJitsuFormats, jiuJitsuTechniques, type JiuJitsuFormat } from "./jiu-jitsu-curriculum";

export const rollNoteLimit = 2500;
export const rollAudioLimit = 3 * 1024 * 1024;
export const rollRecordingSeconds = 60;
export const rollHistoryPageSize = 15;
export const rollPatternLimit = 50;
export const rollAudioExtensions: Readonly<Record<string, string>> = {
  "audio/mp4": "mp4",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
};

export const rollFormat = z.enum(["gi", "no-gi"]);
export const rollLevel = z.enum(["Beginner", "Intermediate", "Advanced"]);
export const rollInput = z.object({
  format: rollFormat,
  level: rollLevel,
  notes: z.string().trim().min(10).max(rollNoteLimit),
});

export const rollRoles = ["attacking", "defending", "unspecified"] as const;
export const rollOutcomes = ["completed", "stopped", "unspecified"] as const;
const rollTechniqueKinds = ["submission", "other"] as const;
const rollTechniqueLimit = 8;
const rollTechnique = z.object({
  name: z.string().trim().min(1).max(100),
  catalogId: z.string().max(100).nullable(),
  role: z.enum(rollRoles),
  outcome: z.enum(rollOutcomes),
  kind: z.enum(rollTechniqueKinds),
  quote: z.string().trim().min(4).max(220),
});

export const rollReview = z.object({
  summary: z.string().trim().min(1).max(500),
  sequence: z.array(z.string().trim().min(1).max(140)).max(8),
  focus: z.string().trim().min(1).max(300),
  drill: z.string().trim().min(1).max(500),
  techniqueIds: z.array(z.string().max(100)).max(3),
  techniques: z.array(rollTechnique).max(rollTechniqueLimit).optional(),
});

export const rollEntryId = z.string().uuid();
export const rollEntryInput = rollInput.extend({ id: rollEntryId, review: rollReview });

export type RollInput = z.infer<typeof rollInput>;
export type RollReview = z.infer<typeof rollReview>;
export type RollTechnique = z.infer<typeof rollTechnique>;
export type RollEntry = z.infer<typeof rollEntryInput> & { dateLabel: string };

export function rollLessons(ids: readonly string[], format: JiuJitsuFormat) {
  return [...new Set(ids)].flatMap((id) => {
    const technique = jiuJitsuTechniques.find((item) => item.id === id && item.demonstrations[format]);
    return technique ? [technique] : [];
  });
}

function normalizeRollText(text: string) {
  return text.normalize("NFKC").trim().toLowerCase().replace(/\s+/g, " ");
}

export function normalizeRollReview(review: RollReview, input: RollInput): RollReview {
  const notes = normalizeRollText(input.notes);
  const seen = new Set<string>();
  const techniques = (review.techniques ?? []).flatMap((technique) => {
    const quote = normalizeRollText(technique.quote);
    if (!notes.includes(quote)) return [];
    const [lesson] = technique.catalogId ? rollLessons([technique.catalogId], input.format) : [];
    const name = lesson?.name ?? technique.name;
    const key = JSON.stringify([normalizeRollText(name), technique.role, quote]);
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ ...technique, name, catalogId: lesson?.id ?? null }];
  });
  const reportedIds = techniques.flatMap(({ catalogId }) => catalogId ? [catalogId] : []);
  const techniqueIds = rollLessons([...reportedIds, ...review.techniqueIds], input.format).slice(0, 3).map(({ id }) => id);
  return { ...review, techniques, techniqueIds };
}

type RollPracticeEntry = {
  format: JiuJitsuFormat;
  dateLabel: string;
  review: RollReview;
};

type TechniqueHistory = {
  name: string;
  rolls: number;
  recent: {
    dateLabel: string;
    format: JiuJitsuFormat;
    actions: Pick<RollTechnique, "role" | "outcome">[];
  }[];
};

export function summarizeRollPractice(entries: readonly RollPracticeEntry[]) {
  const history = new Map<string, TechniqueHistory>();
  let attacking = 0;
  let defending = 0;
  let submissionsCompleted = 0;
  let submissionsWithKnownOutcome = 0;

  for (const entry of entries) {
    const techniquesThisRoll = new Map<string, RollTechnique[]>();
    for (const technique of entry.review.techniques ?? []) {
      if (technique.role === "attacking") attacking++;
      if (technique.role === "defending") defending++;
      if (technique.kind === "submission" && technique.role === "attacking" && technique.outcome !== "unspecified") {
        submissionsWithKnownOutcome++;
        if (technique.outcome === "completed") submissionsCompleted++;
      }
      const key = normalizeRollText(technique.name);
      const actions = techniquesThisRoll.get(key);
      if (actions) actions.push(technique);
      else techniquesThisRoll.set(key, [technique]);
    }

    for (const [key, actions] of techniquesThisRoll) {
      const technique = history.get(key) ?? { name: actions[0].name, rolls: 0, recent: [] };
      technique.rolls++;
      if (technique.recent.length < 3) {
        technique.recent.push({
          dateLabel: entry.dateLabel,
          format: entry.format,
          actions: actions.map(({ role, outcome }) => ({ role, outcome })),
        });
      }
      history.set(key, technique);
    }
  }

  return {
    reviews: entries.length,
    attacking,
    defending,
    submissionsCompleted,
    submissionsWithKnownOutcome,
    techniques: [...history.values()].sort((a, b) => b.rolls - a.rolls || a.name.localeCompare(b.name)),
  };
}

export type RollPracticeSummary = ReturnType<typeof summarizeRollPractice>;

export function reviewRollRequest(input: RollInput) {
  const lessons = jiuJitsuTechniques.filter((technique) => technique.demonstrations[input.format]);
  return {
    data: [
      `## Training context\n${jiuJitsuFormats[input.format].name} · ${input.level}`,
      `## Athlete's account (quoted text)\n${input.notes.split(/\r?\n/).map((line) => `> ${line}`).join("\n")}`,
      `## Available lessons (ID | technique | position | level)\n${lessons.map((item) =>
        `- ${item.id} | ${item.name} | ${item.position} | ${item.level}`
      ).join("\n")}`,
    ].join("\n\n"),
    schema: {
      type: "object",
      additionalProperties: false,
      required: ["hasRoll", "summary", "sequence", "focus", "drill", "techniqueIds", "techniques"],
      properties: {
        hasRoll: { type: "boolean" },
        summary: { type: "string" },
        sequence: { type: "array", items: { type: "string" } },
        focus: { type: "string" },
        drill: { type: "string" },
        techniqueIds: { type: "array", items: { type: "string", enum: lessons.map((item) => item.id) } },
        techniques: {
          type: "array",
          maxItems: rollTechniqueLimit,
          items: {
            type: "object",
            additionalProperties: false,
            required: ["name", "catalogId", "role", "outcome", "kind", "quote"],
            properties: {
              name: { type: "string" },
              catalogId: { type: ["string", "null"] },
              role: { type: "string", enum: rollRoles },
              outcome: { type: "string", enum: rollOutcomes },
              kind: { type: "string", enum: rollTechniqueKinds },
              quote: { type: "string" },
            },
          },
        },
      },
    },
  };
}
