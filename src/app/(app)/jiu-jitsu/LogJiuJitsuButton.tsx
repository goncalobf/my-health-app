"use client";

import { useState } from "react";
import { CalendarPlus } from "lucide-react";
import LogPastActivityModal from "@/components/LogPastActivityModal";
import { JIU_JITSU } from "@/lib/jiu-jitsu";

export default function LogJiuJitsuButton() {
  const [logging, setLogging] = useState(false);
  return (
    <>
      <button type="button" className="btn-primary min-h-11 flex-1 whitespace-nowrap px-3" onClick={() => setLogging(true)}>
        <CalendarPlus size={17} aria-hidden="true" /> Log session
      </button>
      {logging && <LogPastActivityModal initialType={JIU_JITSU} onClose={() => setLogging(false)} />}
    </>
  );
}
