"use client";

import { createContext, useContext, useState } from "react";

const FontContext = createContext<(px: number) => void>(() => {});
export const useFontSize = () => useContext(FontContext);

/* Contexto para colapso da sidebar (fora do zoom-wrap) */
const SidebarCollapsedContext = createContext<boolean>(false);
export const useSidebarCollapsed = () => useContext(SidebarCollapsedContext);

export default function AppShell({
  fontSize,
  children,
}: {
  fontSize: number;
  children: React.ReactNode;
}) {
  const [fs, setFs] = useState(fontSize);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const zoom = fs / 14;
  return (
    <FontContext.Provider value={setFs}>
      <SidebarCollapsedContext.Provider value={sidebarCollapsed}>
        <div className="zoom-wrap" style={{ zoom, "--zoom": zoom } as React.CSSProperties}>
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="sidebar-toggle"
            aria-label={sidebarCollapsed ? "expandir sidebar" : "recolher sidebar"}
          >
            {sidebarCollapsed ? <svg
              width={24}
              height={24}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1={18} y1={15} x2={21} y2={15}></line>
              <line x1={18} y1={9} x2={21} y2={9}></line>
              <line x1={18} y1={21} x2={21} y2={21}></line>
            </svg> : <svg
              width={24}
              height={24}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1={6} y1={15} x2={21} y2={9}></line>
              <line x1={6} y1={9} x2={21} y2={9}></line>
              <line x1={6} y1={21} x2={21} y2={21}></line>
            </svg>}
          </button>
        </div>
      </SidebarCollapsedContext.Provider>
    </FontContext.Provider>
  );
}
