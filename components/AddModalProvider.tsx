"use client";

import { createContext, useCallback, useContext, useState } from "react";
import AddModal from "./AddModal";
import type { TipoLancamento } from "@/lib/types";

export interface AddPrefill {
  iso?: string;
  tipo?: TipoLancamento;
}

const AddModalContext = createContext<{ openAdd: (prefill?: AddPrefill) => void }>({
  openAdd: () => {},
});

export const useAddModal = () => useContext(AddModalContext);

export default function AddModalProvider({ children }: { children: React.ReactNode }) {
  const [prefill, setPrefill] = useState<AddPrefill | null>(null);

  const openAdd = useCallback((p?: AddPrefill) => setPrefill(p ?? {}), []);
  const fechar = useCallback(() => setPrefill(null), []);

  return (
    <AddModalContext.Provider value={{ openAdd }}>
      {children}
      {prefill !== null && (
        <AddModal prefill={prefill} onFechar={fechar} />
      )}
    </AddModalContext.Provider>
  );
}
