"use client";

import { useState } from "react";
import Link from "next/link";
import { brl, saldoClass } from "@/lib/data";
import type { Recorrencia, TipoLancamento } from "@/lib/types";
import { deleteOccurrence, deleteOccurrenceAndFuture } from "@/lib/actions";
import TipoIcon from "./TipoIcon";
import { useAddModal } from "./AddModalProvider";

export interface CardData {
  id: string;
  data: string; // ISO
  tipo: TipoLancamento;
  descricao: string;
  valor: number;
  tag?: string;
  recorrencia: Recorrencia;
}

export interface SaldoRow {
  dia: number;
  iso: string;
  entradas: number;
  saidas: number;
  diarios: number;
  economias: number;
  cartao: number;
  saldo: number;
}

export interface GrupoData {
  key: string;
  mesLabel: string;
  rows: SaldoRow[];
  total: { entradas: number; saidas: number; diarios: number; economias: number; cartao: number; saldo: number };
}

// coluna da tabela -> tipo de lançamento
const COLUNAS: { campo: keyof Omit<SaldoRow, "dia" | "iso" | "saldo">; tipo: TipoLancamento; rotulo: string }[] = [
  { campo: "entradas", tipo: "entrada", rotulo: "entradas" },
  { campo: "saidas", tipo: "saida", rotulo: "saídas" },
  { campo: "diarios", tipo: "diario", rotulo: "diários" },
  { campo: "economias", tipo: "economia", rotulo: "economias" },
  { campo: "cartao", tipo: "cartao", rotulo: "cartão" },
];

const chaveDetalhe = (iso: string, tipo: TipoLancamento) => `${iso}|${tipo}`;

export default function SaldosTable({
  grupos,
  detalhes,
  limite,
  previsaoDiaria,
  hojeISO,
}: {
  grupos: GrupoData[];
  detalhes: Record<string, CardData[]>;
  limite: number;
  previsaoDiaria: number;
  hojeISO: string;
}) {
  const [celula, setCelula] = useState<{ iso: string; tipo: TipoLancamento } | null>(null);

  const cards = celula ? detalhes[chaveDetalhe(celula.iso, celula.tipo)] ?? [] : [];
  const totalCelula = cards.reduce((a, c) => a + c.valor, 0);
  const tipoRotulo = celula ? COLUNAS.find((c) => c.tipo === celula.tipo)?.rotulo ?? celula.tipo : "";

  // célula aberta é um dia futuro de diário sem lançamento real? (mostra a previsão)
  const ehCelulaPrevisao = celula
    ? celula.tipo === "diario" &&
      previsaoDiaria > 0 &&
      celula.iso > hojeISO &&
      (grupos
        .flatMap((g) => g.rows)
        .find((r) => r.iso === celula.iso)?.diarios ?? 0) === 0
    : false;

  return (
    <>
      {grupos.map((g) => (
        <BlocoMes
          key={g.key}
          grupo={g}
          limite={limite}
          previsaoDiaria={previsaoDiaria}
          hojeISO={hojeISO}
          onAbrir={(iso, tipo) => setCelula({ iso, tipo })}
        />
      ))}

      <Drawer
        aberto={celula !== null}
        iso={celula?.iso ?? ""}
        tipo={celula?.tipo ?? "entrada"}
        tipoRotulo={tipoRotulo}
        total={totalCelula}
        cards={cards}
        previsao={ehCelulaPrevisao}
        valorPrevisao={previsaoDiaria}
        onFechar={() => setCelula(null)}
      />
    </>
  );
}

function BlocoMes({
  grupo,
  limite,
  previsaoDiaria,
  hojeISO,
  onAbrir,
}: {
  grupo: GrupoData;
  limite: number;
  previsaoDiaria: number;
  hojeISO: string;
  onAbrir: (iso: string, tipo: TipoLancamento) => void;
}) {
  const { openAdd } = useAddModal();
  // mesmo critério da célula em cinza: dia futuro sem diário real conta a previsão
  const previsaoNoDia = (r: SaldoRow) => !r.diarios && r.iso > hojeISO && previsaoDiaria > 0;
  const diasPrevistos = grupo.rows.filter(previsaoNoDia).length;
  const totalDiarios = grupo.total.diarios + diasPrevistos * previsaoDiaria;

  return (
    <section className="month-block">
      <div className="month-title">{grupo.mesLabel}</div>
      <div className="table-shell">
        <table className="saldos">
          <thead className="saldos-sticky">
            <tr>
              <th>dia</th>
              {COLUNAS.map((c) => (
                <th key={c.campo} className="th-split">
                  <div className="th-split-inner">
                    <span className="th-icon-left"><TipoIcon tipo={c.tipo} size={14} /></span>
                    <span className="th-label-right">{c.rotulo}</span>
                  </div>
                </th>
              ))}
              <th>saldos</th>
            </tr>
          </thead>
          <tbody>
            {grupo.rows.map((r) => (
              <tr key={r.iso}>
                <td className={`day-cell${r.iso === hojeISO ? " today" : ""}`}>{r.dia}</td>
                {COLUNAS.map((c) => {
                  const valor = r[c.campo];
                  const classe =
                    c.campo === "entradas" ? "pos" :
                    c.campo === "saidas" || c.campo === "diarios" ? "neg" :
                    "num";
                  // Dia futuro sem gasto real: mostra a previsão (guia de
                  // orçamento). Hoje/passado ficam zerados até serem lançados.
                  const ehPrevisao = c.tipo === "diario" && previsaoNoDia(r);
                  const vazio = !valor && !ehPrevisao;
                  return (
                    <td key={c.campo} className="cell-split">
                      <div className="cell-split-inner">
                        <button
                          type="button"
                          className={`cell-add ${vazio ? "empty" : ""}`}
                          onClick={() => openAdd({ iso: r.iso, tipo: c.tipo })}
                          title="adicionar lançamento"
                          aria-label={`adicionar ${c.rotulo} em ${r.iso}`}
                        >
                          <span className="icon-type">
                            {ehPrevisao ? (
                              <span className="cell-prev-icon">
                                <img src="/icons/diario.webp" alt="" />
                              </span>
                            ) : (
                              <TipoIcon tipo={c.tipo} size={14} />
                            )}
                          </span>
                          <img className="icon-add" src="/icons/adicon.webp" alt="" width={14} height={14} />
                        </button>
                        <button
                          type="button"
                          className={`cell-val ${classe} cell-click`}
                          onClick={() => onAbrir(r.iso, c.tipo)}
                          title="ver lançamentos"
                        >
                          {valor
                            ? brl(valor)
                            : ehPrevisao
                              ? <span className="forecast">{brl(previsaoDiaria)}</span>
                              : <span className="cell-zero">{brl(0)}</span>}
                        </button>
                      </div>
                    </td>
                  );
                })}
                <td className={`saldo-col ${saldoClass(r.saldo, limite)}`}>{brl(r.saldo)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot className="total-row">
            <tr>
              <td>total</td>
              <td className="pos">{brl(grupo.total.entradas)}</td>
              <td className="neg">{brl(grupo.total.saidas)}</td>
              <td>{brl(totalDiarios)}</td>
              <td>{brl(grupo.total.economias)}</td>
              <td>{brl(grupo.total.cartao)}</td>
              <td className={`saldo-col ${saldoClass(grupo.total.saldo, limite)}`}>{brl(grupo.total.saldo)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

function Drawer({
  aberto,
  iso,
  tipo,
  tipoRotulo,
  total,
  cards,
  previsao,
  valorPrevisao,
  onFechar,
}: {
  aberto: boolean;
  iso: string;
  tipo: TipoLancamento;
  tipoRotulo: string;
  total: number;
  cards: CardData[];
  previsao: boolean;
  valorPrevisao: number;
  onFechar: () => void;
}) {
  const { openAdd } = useAddModal();

  return (
    <>
      <div className={`drawer-backdrop ${aberto ? "show" : ""}`} onClick={onFechar} />
      <aside className={`drawer ${aberto ? "open" : ""}`} aria-hidden={!aberto}>
        <div className="drawer-head">
          <div>
            <div className="drawer-title">{iso.split("-").reverse().join("/")}</div>
            <div className="drawer-sub">
              {tipoRotulo} · {previsao && cards.length === 0 ? brl(valorPrevisao) : brl(total)}
            </div>
          </div>
          <div className="drawer-head-actions">
            <button
              className="btn-add"
              onClick={() => openAdd({ iso, tipo })}
              aria-label="adicionar lançamento"
              title="adicionar lançamento"
            >
              +
            </button>
            <button className="btn-ghost" onClick={onFechar} aria-label="fechar">×</button>
          </div>
        </div>

        <div className="drawer-list">
          {previsao && cards.length === 0 && <PrevisaoCard valor={valorPrevisao} />}
          {cards.length === 0 && !previsao && (
            <p className="muted">sem movimentações por aqui. toque no + para adicionar.</p>
          )}
          {cards.map((c) => (
            <LaunchCard key={`${c.id}_${c.data}`} card={c} />
          ))}
        </div>
      </aside>
    </>
  );
}

// Card do diário projetado (círculo tracejado fúcsia), exibido nas células
// futuras de diário que ainda não têm lançamento real.
function PrevisaoCard({ valor }: { valor: number }) {
  return (
    <div className="launch-card previsao-card">
      <div className="launch-card-head">
        <div className="launch-main">
          <div className="launch-desc">
            <span className="cell-prev-icon cell-prev-icon-lg">
              <img src="/icons/diario.webp" alt="" />
            </span>
            <span>previsão de diário</span>
          </div>
          <div className="launch-meta">valor projetado até o dia chegar</div>
        </div>
        <div className="launch-val previsao-val">{brl(valor)}</div>
      </div>

      <ul className="previsao-notes">
        <li>este valor é uma previsão do diário já cadastrado por você.</li>
        <li>ele zera automaticamente todos os dias à meia-noite.</li>
        <li>
          para editar o valor,{" "}
          <Link className="btn-link" href="/orcamento">toque aqui para alterar a previsão mensal</Link>.
        </li>
      </ul>
    </div>
  );
}

function resumeRecorrencia(r: Recorrencia): string {
  const nome =
    r.tipo === "unica" ? "única" :
    r.tipo === "diaria" ? "diária" :
    r.tipo === "semanal" ? "semanal" :
    r.tipo === "mensal" ? "mensal" : "anual";
  const interv = r.intervalo > 1 ? ` a cada ${r.intervalo}` : "";
  const fim =
    r.fim.tipo === "parcelas" ? ` · ${r.fim.parcelas}x` :
    r.fim.tipo === "data" ? ` · até ${r.fim.data.split("-").reverse().join("/")}` : "";
  return `${nome}${interv}${fim} · desde ${r.inicio.split("-").reverse().join("/")}`;
}

function LaunchCard({ card }: { card: CardData }) {
  const { openEdit } = useAddModal();
  const sinal = card.tipo === "entrada" ? 1 : -1;
  const recorrente = card.recorrencia.tipo !== "unica";

  return (
    <div className="launch-card">
      <div className="launch-card-head">
        <div className="launch-main">
          <div className="launch-desc">
            <TipoIcon tipo={card.tipo} size={15} />
            <span>{card.descricao}</span>
          </div>
          <div className="launch-meta">
            {card.tipo}{card.tag ? ` · ${card.tag}` : ""} · {resumeRecorrencia(card.recorrencia)}
          </div>
        </div>
        <div className="launch-val" style={{ color: sinal > 0 ? "var(--green)" : "var(--red)" }}>
          {brl(sinal * card.valor)}
        </div>
      </div>

      <div className="launch-actions">
        <button type="button" className="btn-link" onClick={() => openEdit(card)}>editar</button>
        <form action={deleteOccurrence}>
          <input type="hidden" name="id" value={card.id} />
          <input type="hidden" name="data" value={card.data} />
          <button type="submit" className="btn-link danger">excluir só este</button>
        </form>
        {recorrente && (
          <form action={deleteOccurrenceAndFuture}>
            <input type="hidden" name="id" value={card.id} />
            <input type="hidden" name="data" value={card.data} />
            <button type="submit" className="btn-link danger">este e os próximos</button>
          </form>
        )}
      </div>
    </div>
  );
}
