"use client";

import { createContext, useContext, useState, useEffect } from "react";

const FontContext = createContext<(px: number) => void>(() => {});
export const useFontSize = () => useContext(FontContext);

/* Hook para persistir estado da sidebar no localStorage */
export function usePersistedSidebarCollapsed() {
  const [collapsed, setCollapsed] = useState(() => {
    // Tenta ler do localStorage, fallback para false
    const stored = typeof window !== "undefined" ? localStorage.getItem("sidebarCollapsed") : null;
    return stored ? stored === "true" : false;
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("sidebarCollapsed", collapsed.toString());
    }
  }, [collapsed]);

  return [collapsed, setCollapsed];
}

export default function AppShell({
  fontSize,
  children,
}: {
  fontSize: number;
  children: React.ReactNode;
}) {
  const [fs, setFs] = useState(fontSize);
  const [sidebarCollapsed, setSidebarCollapsed] = usePersistedSidebarCollapsed();

  const zoom = fs / 14;
  return (
    <FontContext.Provider value={setFs}>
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
        {children}
      </div>
    </FontContext.Provider>
  );
}
