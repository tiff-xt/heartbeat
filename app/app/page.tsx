"use client";

import { useEffect, useState } from "react";
import { useAppData } from "@/lib/store";
import type { HistoryEntry, Tab } from "@/lib/types";
import { sampleProgram } from "@/lib/sample";
import Celebration from "@/components/Celebration";
import Today from "@/components/Today";
import Workout from "@/components/Workout";
import Plans from "@/components/Plans";
import History from "@/components/History";
import ImportView from "@/components/ImportView";
import Me from "@/components/Me";

const TABS: [Tab, string][] = [
  ["today", "Today"],
  ["plans", "Plans"],
  ["history", "History"],
  ["import", "Import"],
  ["me", "Me"],
];

const ICONS: Record<Tab, React.ReactNode> = {
  today: <path d="M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11" />,
  plans: <path d="M9 6.5h11M9 12h11M9 17.5h11M4.5 6.5h.01M4.5 12h.01M4.5 17.5h.01" />,
  history: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </>
  ),
  import: <path d="M12 4v10.5M8 10.5l4 4 4-4M5 19.5h14" />,
  me: (
    <>
      <circle cx="12" cy="8.5" r="3.5" />
      <path d="M5 20c0-3.6 3.1-6 7-6s7 2.4 7 6" />
    </>
  ),
};

export default function Home() {
  const { data, update } = useAppData();
  const [tab, setTab] = useState<Tab>("today");
  const [cheer, setCheer] = useState<HistoryEntry | null>(null);

  // /app?demo loads a sample plan so visitors can try it without importing anything
  useEffect(() => {
    if (!data || !window.location.search.includes("demo")) return;
    window.history.replaceState(null, "", "/app");
    if (data.programs.length) return;
    const p = sampleProgram();
    update((d) => ({ ...d, programs: [p], activeProgramId: p.id }));
  }, [data, update]);

  return (
    <div className="shell">
      <main className="view">
        <div className="enter" key={tab + (tab === "today" && data?.session ? "-workout" : "")}>
        {data && tab === "today" &&
          (data.session ? (
            <Workout data={data} update={update} onFinish={setCheer} />
          ) : (
            <Today data={data} update={update} go={setTab} />
          ))}
        {data && tab === "plans" && <Plans data={data} update={update} go={setTab} />}
        {data && tab === "history" && <History data={data} update={update} />}
        {data && tab === "import" && <ImportView update={update} go={setTab} />}
        {data && tab === "me" && <Me data={data} update={update} />}
        </div>
      </main>
      {cheer && data && <Celebration entry={cheer} data={data} onClose={() => setCheer(null)} />}
      <nav className="tabs" aria-label="Sections">
        {TABS.map(([id, label]) => (
          <button
            key={id}
            className={tab === id ? "tab on" : "tab"}
            aria-current={tab === id ? "page" : undefined}
            onClick={() => {
              setTab(id);
              window.scrollTo(0, 0);
            }}
          >
            <span className="tab-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
                {ICONS[id]}
              </svg>
              {id === "today" && data?.session && <span className="dot" aria-label="workout in progress" />}
            </span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}
