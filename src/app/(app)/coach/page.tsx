import { jiuJitsuCoachQuestion } from "@/lib/jiu-jitsu-curriculum";
import CoachScreen from "./CoachScreen";

export default async function CoachPage({ searchParams }: {
  searchParams: Promise<{ format?: string | string[]; technique?: string | string[] }>;
}) {
  const { format, technique } = await searchParams;
  const initialQuestion = jiuJitsuCoachQuestion(technique, format);
  return <CoachScreen key={initialQuestion} initialQuestion={initialQuestion} />;
}
