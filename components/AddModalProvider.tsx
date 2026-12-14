"use client";

import { createContext, useCallback, useContext, useState } from "react";
import AddModal from "./AddModal";
import type { Recorrencia, TipoLancamento } from "@/lib/types";

export interface AddPrefill {
  iso?: string;
  tipo?: TipoLancamento;
  tag?: string;
}

export interface EditCard {
  id: string;
  descricao: string;
  valor: number;
  tipo: TipoLancamento;
  tag?: string;
  recorrencia: Recorrencia;
}

const AddModalContext = createContext<{
  openAdd: (prefill?: AddPrefill) => void;
  openEdit: (card: EditCard) => void;
}>({
  openAdd: () => {},
  openEdit: () => {},
});

export const useAddModal = () => useContext(AddModalContext);

type ModalState =
  | null
  | { mode: "add"; prefill: AddPrefill }
  | { mode: "edit"; card: EditCard };

export default function AddModalProvider({ children }: { children: React.ReactNode }) {
  const [modal, setModal] = useState<ModalState>(null);

  const openAdd = useCallback((p?: AddPrefill) => setModal({ mode: "add", prefill: p ?? {} }), []);
  const openEdit = useCallback((card: EditCard) => setModal({ mode: "edit", card }), []);
  const fechar = useCallback(() => setModal(null), []);

  return (
    <AddModalContext.Provider value={{ openAdd, openEdit }}>
      {children}
      {modal !== null && (
        <AddModal
          prefill={modal.mode === "add" ? modal.prefill : undefined}
          edit={modal.mode === "edit" ? modal.card : undefined}
          onFechar={fechar}
        />
      )}
    </AddModalContext.Provider>
  );
}
