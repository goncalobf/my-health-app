import { requireAppUser } from "@/lib/app-user";
import { rollAudioExtensions, rollAudioLimit, rollNoteLimit } from "@/lib/jiu-jitsu-journal";
import { isRateLimited } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const user = await requireAppUser();
  const audioType = request.headers.get("content-type")?.split(";")[0].trim() ?? "";
  const extension = Object.hasOwn(rollAudioExtensions, audioType) ? rollAudioExtensions[audioType] : null;
  if (!extension) return Response.json({ error: "This recording format is unsupported." }, { status: 415 });
  if (Number(request.headers.get("content-length")) > rollAudioLimit) {
    return Response.json({ error: "The recording is too large. Try a shorter note." }, { status: 413 });
  }
  const key = process.env.OPENAI_API_KEY;
  if (!key) return Response.json({ error: "Transcription is currently unavailable." }, { status: 503 });
  if (isRateLimited(`bjj-roll-transcribe:${user.id}`, { max: 10, windowMs: 10 * 60 * 1000 })) {
    return Response.json({ error: "Too many recordings. Try again shortly." }, { status: 429 });
  }

  try {
    const audio = await request.blob();
    if (!audio.size) return Response.json({ error: "Record a short note first." }, { status: 400 });
    if (audio.size > rollAudioLimit) {
      return Response.json({ error: "The recording is too large. Try a shorter note." }, { status: 413 });
    }
    const form = new FormData();
    form.append("file", audio, `roll.${extension}`);
    form.append("model", "gpt-transcribe");
    form.append("prompt", "Brazilian jiu-jitsu training notes about gi or no-gi sparring, guard passing, sweeps, and positional escapes.");
    const response = await fetch("https://api.openai.com/v1/audio/transcriptions", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}` },
      body: form,
      signal: AbortSignal.timeout(25_000),
    });
    if (!response.ok) throw new Error("Transcription failed");
    const result: unknown = await response.json();
    const transcript = result && typeof result === "object" && "text" in result && typeof result.text === "string"
      ? result.text.trim() : "";
    if (!transcript) return Response.json({ error: "No speech was detected. Try recording again." }, { status: 422 });
    if (transcript.length > rollNoteLimit) {
      return Response.json({ error: "The transcript is too long. Try a shorter recording." }, { status: 422 });
    }
    return Response.json({ transcript }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ error: "The recording couldn’t be transcribed. Try again or type your notes." }, { status: 502 });
  }
}
