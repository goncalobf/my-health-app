import { requireAppUser } from "@/lib/app-user";
import { normalizeRollReview, reviewRollRequest, rollInput, rollNoteLimit, rollReview } from "@/lib/jiu-jitsu-journal";
import { isCoachConfigured, structuredCoachResponse } from "@/lib/openai";
import { isRateLimited } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const user = await requireAppUser();
  const parsed = rollInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: `Select a format and level, and enter 10–${rollNoteLimit} characters of notes.` }, { status: 400 });
  }
  if (!isCoachConfigured()) return Response.json({ error: "Coach is currently unavailable." }, { status: 503 });
  if (isRateLimited(`bjj-roll-review:${user.id}`, { max: 10, windowMs: 10 * 60 * 1000 })) {
    return Response.json({ error: "Too many reviews. Try again shortly." }, { status: 429 });
  }

  const input = parsed.data;
  try {
    const result = await structuredCoachResponse<{ hasRoll: boolean }>({
      name: "fitlog_bjj_roll_review",
      ...reviewRollRequest(input),
      maxOutputTokens: 3000,
    });
    if (result?.hasRoll === false) {
      return Response.json({ error: "Describe a practice roll, including a position or transition you remember." }, { status: 422 });
    }
    if (result?.hasRoll !== true) throw new Error("Invalid review");
    const review = normalizeRollReview(rollReview.parse(result), input);
    return Response.json({ review }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "Coach couldn’t review your roll. Your notes are ready to retry." }, { status: 502 });
  }
}
