"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// `de`/`ate` chegam como YYYY-MM (meses 01-12).
export default function RangePicker({
  label,
  de,
  ate,
}: {
  label: string;
  de: string;
  ate: string;
}) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [novoDe, setNovoDe] = useState(de);
  const [novoAte, setNovoAte] = useState(ate);
  const wrapRef = useRef<HTMLDivElement>(null);

  // fecha ao clicar fora
  useEffect(() => {
    if (!aberto) return;
    const onDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [aberto]);

  // sincroniza com a faixa atual ao reabrir
  const abrir = () => {
    setNovoDe(de);
    setNovoAte(ate);
    setAberto((v) => !v);
  };

  const aplicar = () => {
    if (!novoDe || !novoAte) return;
    // garante ate >= de
    const [inicio, fim] = novoDe <= novoAte ? [novoDe, novoAte] : [novoAte, novoDe];
    router.push(`/saldos?de=${inicio}&ate=${fim}`);
    setAberto(false);
  };

  return (
    <div className="range-wrap" ref={wrapRef}>
      <button className="range-pill" onClick={abrir} aria-expanded={aberto}>
        {label}
      </button>

      {aberto && (
        <div className="range-pop">
          <label className="range-field">
            <span>mês de início</span>
            <input type="month" value={novoDe} onChange={(e) => setNovoDe(e.target.value)} />
          </label>
          <label className="range-field">
            <span>mês final</span>
            <input type="month" value={novoAte} onChange={(e) => setNovoAte(e.target.value)} />
          </label>
          <div className="range-actions">
            <button className="btn-primary" onClick={aplicar}>aplicar</button>
            <button className="btn-link" onClick={() => setAberto(false)}>cancelar</button>
          </div>
        </div>
      )}
    </div>
  );
}
