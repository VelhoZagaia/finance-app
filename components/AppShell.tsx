"use client";

import { createContext, useContext, useState } from "react";

const FontContext = createContext<(px: number) => void>(() => {});

export const useFontSize = () => useContext(FontContext);

export default function AppShell({
  fontSize,
  children,
}: {
  fontSize: number;
  children: React.ReactNode;
}) {
  const [fs, setFs] = useState(fontSize);

  const zoom = fs / 14;
  return (
    <FontContext.Provider value={setFs}>
      <div className="zoom-wrap">
        <div style={{ zoom, "--zoom": zoom } as React.CSSProperties}>{children}</div>
      </div>
    </FontContext.Provider>
  );
}