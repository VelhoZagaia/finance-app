"use client";

import { useState, useEffect } from "react";
import { brl, k, saldoClass } from "@/lib/data";

export const dynamic = "force-dynamic";

interface HorizonteData {
  meses: string[];
  dias: number[];
  matriz: number[][];
  hoje: string;
  limite: number;
}

export default function HorizontePage() {
  const [mesesProjecao, setMesesProjecao] = useState(12);
  const [dados, setDados] = useState<HorizonteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  // índice do primeiro mês visível na tabela (deslocamento horizontal)
  const [deslocamento, setDeslocamento] = useState(0);

  const COLUNAS_VISIVEIS = 12;

  useEffect(() => {
    let cancelled = false;

    async function carregar() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/horizonte?meses=${mesesProjecao}`);
        if (!res.ok) throw new Error("Erro ao carregar projeção");
        const data: HorizonteData = await res.json();
        if (!cancelled) setDados(data);
      } catch (err) {
        if (!cancelled) setError("Falha ao carregar dados");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    carregar();
    return () => { cancelled = true; };
  }, [mesesProjecao]);

  if (loading) return <div className="muted">Carregando...</div>;
  if (error) return <div className="muted" style={{ color: "var(--red)" }}>{error}</div>;
  if (!dados) return null;

  const { meses, dias, matriz, hoje, limite } = dados;

  // Limitar o deslocamento para não ultrapassar o número de meses
  const deslocamentoMax = Math.max(0, meses.length - COLUNAS_VISIVEIS);
  const deslocAtual = Math.min(deslocamento, deslocamentoMax);

  // Meses visíveis dentro da janela de 12 colunas
  const mesesVisiveis = meses.slice(deslocAtual, deslocAtual + COLUNAS_VISIVEIS);

  // Largura fixa de uma coluna de mês (em px) para o deslocamento animado
  const COL_W = 64;
  // coluna está dentro da janela visível?
  const colunaAtiva = (mi: number) => mi >= deslocAtual && mi < deslocAtual + COLUNAS_VISIVEIS;

  // Avançar deslocamento (com clamp no máximo)
  const avancar = (n: number) => {
    setDeslocamento((prev) => Math.min(Math.max(prev + n, 0), deslocamentoMax));
  };

  // Analisar situação futura para mensagens de apoio (usa todos os meses projetados)
  let mensagemApoio = "";
  let classeMensagem = "muted";

  let temNegativo = false;
  let temPositivoAcimaLimite = false;
  let primeiroNegativoMes = -1;
  let mesesPositivos = 0;

  for (let mi = 0; mi < meses.length; mi++) {
    const ultimoDiaIdx = Math.min(dias.length - 1, 27);
    const saldo = matriz[ultimoDiaIdx]?.[mi] ?? 0;

    if (saldo < 0) {
      temNegativo = true;
      if (primeiroNegativoMes === -1) primeiroNegativoMes = mi;
    }
    if (saldo > limite) temPositivoAcimaLimite = true;
    if (saldo > 0) mesesPositivos++;
  }

  if (temNegativo) {
    const mesNome = meses[primeiroNegativoMes];
    mensagemApoio = `⚠️ Alerta: saldo negativo projetado a partir de ${mesNome}.`;
    classeMensagem = "negativo";
  } else if (temPositivoAcimaLimite) {
    mensagemApoio = `✅ Saldo saudável: positivo acima do limite por ${mesesPositivos} de ${meses.length} meses.`;
    classeMensagem = "positivo";
  } else {
    mensagemApoio = `ℹ️ Saldo positivo, mas próximo do limite (amarelo) por ${mesesPositivos} de ${meses.length} meses.`;
    classeMensagem = "atencao";
  }

  return (
    <div>
      {/* Header sticky */}
      <div className="page-header" style={{ display: "flex", alignItems: "center", gap: 16, position: "sticky", top: 0, zIndex: 10, background: "var(--bg)", padding: "0 16px", borderBottom: "1px solid var(--border-soft)" }}>
        <h1 className="page-title" style={{ margin: 0 }}>horizonte de saldos</h1>
      </div>

      {/* Slider abaixo do header */}
      <div className="horizonte-slider-container" style={{ display: "flex", alignItems: "center", gap: 12, flex: 1, maxWidth: 400, marginTop: 8 }}>
        <label style={{ fontSize: 13, color: "var(--text-soft)", whiteSpace: "nowrap" }}>
          meses à frente:
        </label>
        <input
          type="range"
          min="1"
          max="600"
          value={mesesProjecao}
          onChange={(e) => {
            setMesesProjecao(Number(e.target.value));
            setDeslocamento(0); // reseta o deslocamento ao mudar a projeção
          }}
          style={{ flex: 1, accentColor: "var(--orange)" }}
          aria-label="meses de projeção"
        />
        <span style={{ fontSize: 13, fontWeight: 600, fontVariantNumeric: "tabular-nums", minWidth: 40, textAlign: "right" }}>
          {mesesProjecao}
        </span>
      </div>

      {/* Navegação horizontal: setas acima da tabela */}
      {meses.length > COLUNAS_VISIVEIS && (
        <div className="horizonte-navegacao" style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, marginTop: 8 }}>
          <button
            onClick={() => avancar(-1)}
            disabled={deslocAtual <= 0}
            aria-label="voltar 1 mês"
            style={{
              padding: "6px 10px",
              fontSize: 13,
              cursor: deslocAtual <= 0 ? "not-allowed" : "pointer",
              opacity: deslocAtual <= 0 ? 0.4 : 1,
              border: "1px solid var(--border)",
              background: deslocAtual <= 0 ? "var(--bg-muted)" : "var(--bg)",
              borderRadius: 6,
            }}
          >
            −1
          </button>
          <button
            onClick={() => avancar(-5)}
            disabled={deslocAtual <= 0}
            aria-label="voltar 5 meses"
            style={{
              padding: "6px 10px",
              fontSize: 13,
              cursor: deslocAtual <= 0 ? "not-allowed" : "pointer",
              opacity: deslocAtual <= 0 ? 0.4 : 1,
              border: "1px solid var(--border)",
              background: deslocAtual <= 0 ? "var(--bg-muted)" : "var(--bg)",
              borderRadius: 6,
            }}
          >
            −5
          </button>
          <button
            onClick={() => avancar(-10)}
            disabled={deslocAtual <= 0}
            aria-label="voltar 10 meses"
            style={{
              padding: "6px 10px",
              fontSize: 13,
              cursor: deslocAtual <= 0 ? "not-allowed" : "pointer",
              opacity: deslocAtual <= 0 ? 0.4 : 1,
              border: "1px solid var(--border)",
              background: deslocAtual <= 0 ? "var(--bg-muted)" : "var(--bg)",
              borderRadius: 6,
            }}
          >
            −10
          </button>
          <span style={{ fontSize: 12, color: "var(--text-soft)", minWidth: 140, textAlign: "center" }}>
            mostrando {deslocAtual + 1} a {Math.min(deslocAtual + COLUNAS_VISIVEIS, meses.length)} de {meses.length} meses
          </span>
          <button
            onClick={() => avancar(10)}
            disabled={deslocAtual >= deslocamentoMax}
            aria-label="avançar 10 meses"
            style={{
              padding: "6px 10px",
              fontSize: 13,
              cursor: deslocAtual >= deslocamentoMax ? "not-allowed" : "pointer",
              opacity: deslocAtual >= deslocamentoMax ? 0.4 : 1,
              border: "1px solid var(--border)",
              background: deslocAtual >= deslocamentoMax ? "var(--bg-muted)" : "var(--bg)",
              borderRadius: 6,
            }}
          >
            +10
          </button>
          <button
            onClick={() => avancar(5)}
            disabled={deslocAtual >= deslocamentoMax}
            aria-label="avançar 5 meses"
            style={{
              padding: "6px 10px",
              fontSize: 13,
              cursor: deslocAtual >= deslocamentoMax ? "not-allowed" : "pointer",
              opacity: deslocAtual >= deslocamentoMax ? 0.4 : 1,
              border: "1px solid var(--border)",
              background: deslocAtual >= deslocamentoMax ? "var(--bg-muted)" : "var(--bg)",
              borderRadius: 6,
            }}
          >
            +5
          </button>
          <button
            onClick={() => avancar(1)}
            disabled={deslocAtual >= deslocamentoMax}
            aria-label="avançar 1 mês"
            style={{
              padding: "6px 10px",
              fontSize: 13,
              cursor: deslocAtual >= deslocamentoMax ? "not-allowed" : "pointer",
              opacity: deslocAtual >= deslocamentoMax ? 0.4 : 1,
              border: "1px solid var(--border)",
              background: deslocAtual >= deslocamentoMax ? "var(--bg-muted)" : "var(--bg)",
              borderRadius: 6,
            }}
          >
            +1
          </button>
        </div>
      )}

      <div className="horizonte-wrap">
        <table className="horizonte" style={{ transform: `translateX(${-deslocAtual * COL_W}px)`, transition: "transform 0.3s ease" }}>
          <thead>
            <tr>
              <th className="day-column">dia</th>
              {meses.map((m, mi) => (
                <th key={m} className="horizonte-col" style={{ opacity: colunaAtiva(mi) ? 1 : 0, transition: "opacity 0.3s ease" }}>{m}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dias.map((d, i) => (
              <tr key={d}>
                <td className="day-column">{d}</td>
                {matriz[i].map((v, mi) => (
                  <td key={mi} className={`${saldoClass(v, limite)} horizonte-col`} style={{ opacity: colunaAtiva(mi) ? 1 : 0, transition: "opacity 0.3s ease" }}>
                    {k(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className={`muted ${classeMensagem}`} style={{ marginTop: 16, fontSize: 12, fontWeight: 500 }}>
        {mensagemApoio}
      </p>

      <p className="muted" style={{ marginTop: 8, fontSize: 11 }}>
        projeção a partir de {hoje} · valores em milhares (K) · verde = saldo positivo acima de {brl(limite)}, amarelo = positivo até {brl(limite)}, vermelho = negativo, cinza = zero.
      </p>
    </div>
  );
}
