import { readDb } from "@/lib/db";
import { ledgerFor, groupByMonth, daysInMonth, toISO } from "@/lib/calc";
import { brl, MESES_FULL } from "@/lib/data";
import TipoIcon from "@/components/TipoIcon";

export const dynamic = "force-dynamic";

export default async function TotaisPage() {
  const db = await readDb();
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes0 = hoje.getMonth();

  const fimDoMes = toISO(new Date(ano, mes0 + 1, 0));
  const ledger = ledgerFor(db, fimDoMes);
  const mes = groupByMonth(ledger).find((m) => m.ano === ano && m.mes === mes0);

  const total = mes?.total ?? { entradas: 0, saidas: 0, diarios: 0, economias: 0, cartao: 0, saldo: db.settings.saldoInicial };
  const saldoFim = total.saldo;
  const performance = saldoFim - db.settings.saldoInicial;
  const custoDeVida = total.saidas + total.diarios + total.cartao;
  const economizadoPct = total.entradas > 0 ? ((total.economias / total.entradas) * 100) : 0;

  const diasNoMes = daysInMonth(ano, mes0);
  const diaHoje = hoje.getDate();
  const diasRestantes = Math.max(0, diasNoMes - diaHoje);
  const mediaDiaria = diaHoje > 0 ? (total.saidas + total.diarios + total.cartao) / diaHoje : 0;
  const valorDiario = total.entradas > 0 ? total.entradas / diasNoMes : 0;
  const previsto = diasRestantes * valorDiario;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
        <h1 className="page-title page-title-shifted" style={{ margin: 0 }}>totais</h1>
        <span className="range-pill">
          {MESES_FULL[mes0]}/{ano}
        </span>
      </div>

      <h2 style={{ fontSize: 13, color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 12 }}>
        cálculos do mês
      </h2>

      <div className="kpi-grid">
        <div className="kpi">
          <div className="label">performance</div>
          <div className="value" style={{ color: performance >= 0 ? "var(--green)" : "var(--red)" }}>{brl(performance)}</div>
          <div className="hint">saldo final − saldo inicial do período</div>
        </div>
        <div className="kpi">
          <div className="label">economizado</div>
          <div className="value">{economizadoPct.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}%</div>
          <div className="hint" style={{ color: economizadoPct < 10 ? "var(--yellow)" : "var(--green)" }}>
            {economizadoPct < 10 ? "abaixo do ideal" : "dentro do ideal"}
          </div>
        </div>
        <div className="kpi">
          <div className="label">custo de vida</div>
          <div className="value">{brl(custoDeVida)}</div>
          <div className="hint" style={{ color: custoDeVida <= total.entradas ? "var(--green)" : "var(--red)" }}>
            {custoDeVida <= total.entradas ? "dentro da renda" : "acima da renda"}
          </div>
        </div>
        <div className="kpi">
          <div className="label">média diária</div>
          <div className="value">{brl(mediaDiaria)}</div>
          <div className="hint">referência {brl(valorDiario)}</div>
        </div>
      </div>

      <h2 style={{ fontSize: 13, color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.04em", marginBottom: 12 }}>
        fluxo do mês
      </h2>

      <div className="flow-grid">
        <div className="flow-item">
          <div className="label"><TipoIcon tipo="entrada" />receitas</div>
          <div className="value" style={{ color: "var(--green)" }}>{brl(total.entradas)}</div>
        </div>
        <div className="flow-item">
          <div className="label"><TipoIcon tipo="saida" />despesas</div>
          <div className="value" style={{ color: "var(--red)" }}>{brl(total.saidas)}</div>
        </div>
        <div className="flow-item">
          <div className="label"><TipoIcon tipo="diario" />diários</div>
          <div className="value">{brl(total.diarios)}</div>
        </div>
        <div className="flow-item">
          <div className="label"><TipoIcon tipo="economia" />economias</div>
          <div className="value">{brl(total.economias)}</div>
        </div>
        <div className="flow-item">
          <div className="label"><TipoIcon tipo="cartao" />cartão</div>
          <div className="value">{brl(total.cartao)}</div>
        </div>
      </div>

      <div className="predict-box">
        <div>
          <div className="label">previsão de orçamento diário mensal</div>
          <div style={{ display: "flex", alignItems: "center", gap: 18, marginTop: 6 }}>
            <div>
              <div className="label" style={{ fontSize: 11 }}>dias restantes</div>
              <div className="value">{diasRestantes}</div>
            </div>
            <div className="mult">×</div>
            <div>
              <div className="label" style={{ fontSize: 11 }}>valor diário</div>
              <div className="value">{brl(valorDiario)}</div>
            </div>
            <div className="mult">=</div>
            <div>
              <div className="label" style={{ fontSize: 11 }}>total previsto</div>
              <div className="total">{brl(previsto)}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
