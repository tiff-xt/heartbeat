"use client";

import { useState } from "react";
import { useAppData } from "@/lib/store";
import Today from "@/components/Today";
import Workout from "@/components/Workout";
import Plans from "@/components/Plans";
import History from "@/components/History";
import ImportView from "@/components/ImportView";
import Me from "@/components/Me";

const TABS = [
  ["today", "Today"],
  ["plans", "Plans"],
  ["history", "History"],
  ["import", "Import"],
  ["me", "Me"],
] as const;
export type Tab = (typeof TABS)[number][0];

export default function Home() {
  const { data, update } = useAppData();
  const [tab, setTab] = useState<Tab>("today");

  return (
    <div className="shell">
      <main className="view">
        {data && tab === "today" &&
          (data.session ? (
            <Workout data={data} update={update} />
          ) : (
            <Today data={data} update={update} go={setTab} />
          ))}
        {data && tab === "plans" && <Plans data={data} update={update} go={setTab} />}
        {data && tab === "history" && <History data={data} update={update} />}
        {data && tab === "import" && <ImportView update={update} go={setTab} />}
        {data && tab === "me" && <Me data={data} update={update} />}
      </main>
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
            {label}
            {id === "today" && data?.session && <span className="dot" aria-label="workout in progress" />}
          </button>
        ))}
      </nav>
    </div>
  );
}
