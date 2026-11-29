import PageHeader from "@/components/PageHeader";
import JiuJitsuLibrary from "./JiuJitsuLibrary";

export default function JiuJitsuPage() {
  return (
    <>
      <PageHeader
        title="Jiu-jitsu"
        description="Find a technique, see when it works, and take a drill to your next class."
        back="/workouts"
      />
      <JiuJitsuLibrary />
    </>
  );
}
