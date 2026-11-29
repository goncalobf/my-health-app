import { requireAppUser } from "@/lib/app-user";
import { normalizeRollReview, rollEntryId, rollEntryInput } from "@/lib/jiu-jitsu-journal";
import { deleteRollEntry, saveRollEntry } from "@/lib/jiu-jitsu-journal-storage";

export async function POST(request: Request) {
  const user = await requireAppUser();
  const parsed = rollEntryInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return Response.json({ error: "This review could not be saved. Try reviewing your notes again." }, { status: 400 });
  }
  const { review, ...entry } = parsed.data;
  try {
    await saveRollEntry(user.id, {
      ...entry,
      review: normalizeRollReview(review, entry),
    });
    return Response.json({ id: entry.id }, { status: 201 });
  } catch {
    return Response.json({ error: "The journal is temporarily unavailable. Try saving again." }, { status: 503 });
  }
}

export async function DELETE(request: Request) {
  const user = await requireAppUser();
  const body = await request.json().catch(() => null);
  const parsed = rollEntryId.safeParse(body?.id);
  if (!parsed.success) return Response.json({ error: "Invalid entry." }, { status: 400 });

  try {
    if (!await deleteRollEntry(user.id, parsed.data)) {
      return Response.json({ error: "Entry not found." }, { status: 404 });
    }
    return new Response(null, { status: 204 });
  } catch {
    return Response.json({ error: "The journal is temporarily unavailable. Try again." }, { status: 503 });
  }
}
