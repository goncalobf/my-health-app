import PageHeader from "@/components/PageHeader";
import { jiuJitsuTechniques } from "@/lib/jiu-jitsu-curriculum";
import JiuJitsuLibrary from "./JiuJitsuLibrary";

export default function JiuJitsuPage() {
  return (
    <>
      <PageHeader
        title="Technique library"
        description={`${jiuJitsuTechniques.length} techniques across Gi and No-Gi. Find a demonstration and a drill for your next class.`}
        back="/jiu-jitsu"
      />
      <JiuJitsuLibrary />
    </>
  );
}
