import { db } from "@/db";
import { workoutDayChoices } from "@/db/schema";
import { requireAppUser } from "@/lib/app-user";
import { todayISO } from "@/lib/utils";
import { jiuJitsuDayUpdate } from "@/lib/workout-day";

export async function PUT(req: Request) {
  const user = await requireAppUser();
  const parsed = jiuJitsuDayUpdate.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return Response.json({ error: "Invalid jiu-jitsu plan." }, { status: 400 });
  const day = todayISO();
  if (parsed.data.day !== day) {
    return Response.json({ error: "The date has changed. Refresh to plan today." }, { status: 409 });
  }

  const [row] = await db.insert(workoutDayChoices)
    .values({ userId: user.id, day, jiuJitsu: parsed.data.planned, gymChosen: false })
    .onConflictDoUpdate({
      target: [workoutDayChoices.userId, workoutDayChoices.day],
      set: { jiuJitsu: parsed.data.planned },
    })
    .returning({ planned: workoutDayChoices.jiuJitsu });
  return Response.json(row);
}
