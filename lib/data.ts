// helpers de formatação em português brasileiro

export const brl = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const brlSigned = (n: number) => {
  const s = n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", signDisplay: "always" });
  // coloca o sinal antes do R$
  return s.replace(/^(.*)R\$/, (m, p) => `${p.trim()} R$`).replace(/\s+/g, " ");
};

export const brlPlain = (n: number) =>
  n.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// saldo positivo/zero/negativo -> classe de cor
export function saldoClass(v: number): string {
  if (v > 0) return "pos";
  if (v < 0) return "neg";
  return "num";
}

// valor "k" para a tabela horizonte (3,61K)
export const k = (v: number) => {
  if (v === 0) return "0";
  const r = (v / 1000).toFixed(2).replace(".", ",");
  return `${r}K`;
};

export const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
export const MESES_FULL = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];

// Tipos
export interface Row {
  dia: number;
  entradas: number;
  saidas: number;
  diarios: number;
  economias: number;
  cartao: number;
  saldo: number;
}

export interface MonthData {
  ano: number;
  mes: number; // 0-11
  rows: Row[];
  total: Omit<Row, "dia">;
}

// Gera saldos diários com padrão realista baseado nas screenshots.
// Recebem salário no início do mês, gastos diários decrementam.
function genMonth(ano: number, mes: number, saldoInicial: number): { rows: Row[]; total: Omit<Row, "dia">; nextSaldo: number } {
  const daysInMonth = new Date(ano, mes + 1, 0).getDate();
  const rows: Row[] = [];
  let saldo = saldoInicial;
  let entradasT = 0, saidasT = 0, diariosT = 0, economiasT = 0, cartaoT = 0;

  for (let dia = 1; dia <= daysInMonth; dia++) {
    let entradas = 0, saidas = 0, diarios = 0, economias = 0, cartao = 0;

    // salário no dia 5
    if (dia === 5) { entradas += 6317.23; }
    // despesas fixas no início
    if (dia === 6) { saidas += 1200; }
    if (dia === 10) { saidas += 850.59; }
    if (dia === 15) { saidas += 845; }
    if (dia === 20) { saidas += 0; }
    // cartão (fatura) no dia 8
    if (dia === 8) { cartao += 1029.65; }
    // economia no dia 25
    if (dia === 25) { economias += 500; }
    // diários variados
    if (dia % 2 === 0) { diarios += 64; }
    if (dia % 5 === 0 && dia !== 5) { diarios += 120; }

    saldo = saldo + entradas - saidas - diarios - economias - cartao;
    entradasT += entradas; saidasT += saidas; diariosT += diarios; economiasT += economias; cartaoT += cartao;

    rows.push({ dia, entradas, saidas, diarios, economias, cartao, saldo });
  }

  return {
    rows,
    total: { entradas: entradasT, saidas: saidasT, diarios: diariosT, economias: economiasT, cartao: cartaoT, saldo },
    nextSaldo: saldo,
  };
}

export function buildYear(ano: number): MonthData[] {
  const out: MonthData[] = [];
  let saldo = 4000;
  for (let m = 0; m < 12; m++) {
    const g = genMonth(ano, m, saldo);
    out.push({ ano, mes: m, rows: g.rows, total: g.total });
    saldo = g.nextSaldo;
  }
  return out;
}

// dados dos últimos 3 meses (ago, set, out 2026) - valores aproximados das screenshots
export const SALDOS_RECENT: MonthData[] = (() => {
  const ano = 2026;
  const data: { mes: number; rows: Partial<Row>[] }[] = [
    {
      mes: 7, // ago
      rows: [
        { dia: 1, saldo: 4812.30, entradas: 0, saidas: 0, diarios: 0, economias: 0, cartao: 0 },
        { dia: 5, saldo: 11129.53, entradas: 6317.23, saidas: 0, diarios: 0, economias: 0, cartao: 0 },
        { dia: 6, saldo: 9929.53, saidas: 1200 },
        { dia: 8, saldo: 8899.88, cartao: 1029.65 },
        { dia: 10, saldo: 8049.29, saidas: 850.59 },
        { dia: 12, saldo: 7985.29, diarios: 64 },
        { dia: 15, saldo: 7140.29, saidas: 845 },
        { dia: 20, saldo: 7076.29, diarios: 64 },
        { dia: 25, saldo: 6576.29, economias: 500 },
        { dia: 28, saldo: 6364.29, diarios: 212 },
      ],
    },
    {
      mes: 8, // set
      rows: [
        { dia: 1, saldo: 6364.29 },
        { dia: 5, saldo: 12681.52, entradas: 6317.23 },
        { dia: 6, saldo: 11481.52, saidas: 1200 },
        { dia: 8, saldo: 10451.87, cartao: 1029.65 },
        { dia: 10, saldo: 9601.28, saidas: 850.59 },
        { dia: 15, saldo: 8696.28, saidas: 905 },
        { dia: 22, saldo: 8568.28, diarios: 128 },
        { dia: 25, saldo: 8068.28, economias: 500 },
        { dia: 30, saldo: 7700.28, diarios: 368 },
      ],
    },
    {
      mes: 9, // out
      rows: [
        { dia: 1, saldo: 7700.28 },
        { dia: 3, saldo: 7636.28, diarios: 64 },
        { dia: 5, saldo: 13953.51, entradas: 6317.23 },
        { dia: 6, saldo: 12753.51, saidas: 1200 },
        { dia: 8, saldo: 11723.86, cartao: 1029.65 },
        { dia: 10, saldo: 10873.27, saidas: 850.59 },
        { dia: 14, saldo: 10809.27, diarios: 64 },
        { dia: 15, saldo: 9964.27, saidas: 845 },
        { dia: 20, saldo: 9900.27, diarios: 64 },
        { dia: 25, saldo: 9400.27, economias: 500 },
        { dia: 28, saldo: 9124.27, diarios: 276 },
      ],
    },
  ];

  return data.map(({ mes, rows }) => {
    let prev = mes === 7 ? 4812.30 : mes === 8 ? 6364.29 : 7700.28;
    const full: Row[] = rows.map(r => {
      const dia = r.dia!;
      const entradas = r.entradas ?? 0;
      const saidas = r.saidas ?? 0;
      const diarios = r.diarios ?? 0;
      const economias = r.economias ?? 0;
      const cartao = r.cartao ?? 0;
      const saldo = r.saldo ?? prev;
      prev = saldo;
      return { dia, entradas, saidas, diarios, economias, cartao, saldo };
    });
    const total = full.reduce(
      (a, r) => ({
        entradas: a.entradas + r.entradas,
        saidas: a.saidas + r.saidas,
        diarios: a.diarios + r.diarios,
        economias: a.economias + r.economias,
        cartao: a.cartao + r.cartao,
        saldo: r.saldo,
      }),
      { entradas: 0, saidas: 0, diarios: 0, economias: 0, cartao: 0, saldo: 0 }
    );
    return { ano, mes, rows: full, total };
  });
})();

// Totais do mês atual (dez/2026) - baseado na screenshot 6
export const TOTAIS_MES = {
  ano: 2026, mes: 11,
  performance: 483.99,
  economizado: 7.91,
  custoDeVida: 5333.24,
  mediaDiaria: 0,
  refDiaria: 64.00,
  // fluxo
  receitas: 6317.23,
  despesas: 2895.59,
  diarios: 0,
  economias: 500,
  cartao: 1029.65,
  // previsão
  diasRestantes: 22,
  valorDiario: 64,
};

// Horizonte de saldos - 12 meses começando dez/2026
export const HORIZONTE: { meses: string[]; dias: number[]; matriz: number[][] } = (() => {
  const meses: string[] = [];
  const startIdx = 11; // dez 2026
  for (let i = 0; i < 12; i++) {
    const m = (startIdx + i) % 12;
    const y = 2026 + Math.floor((startIdx + i) / 12);
    meses.push(`${MESES[m]}/${String(y).slice(2)}`);
  }
  const dias: number[] = [];
  for (let d = 1; d <= 28; d++) dias.push(d);
  // gera matriz com padrão: começa ~6.61K em dez/1, sobe no início de cada mês
  const matriz: number[][] = [];
  let base = 6610;
  for (let r = 0; r < dias.length; r++) {
    const row: number[] = [];
    let saldo = base - r * 30; // descendo ao longo do mês
    for (let c = 0; c < meses.length; c++) {
      // começa de mês com valor de salário + carry, decai ao longo do mês
      const monthStart = c === 0 ? base : base + c * 320;
      const withinMonth = Math.max(0, r);
      const decay = withinMonth * (28 + c);
      const v = Math.max(800, monthStart - decay);
      row.push(Math.round(v));
    }
    matriz.push(row);
  }
  // ajuste grosseiro para refletir o "abril/27 ~10.31K" da screenshot
  matriz[0][matriz[0].length - 1] = 10310;
  return { meses, dias, matriz };
})();

// Tags
export const TAGS: { nome: string; cor: string }[] = [
  { nome: "salário",          cor: "#16a34a" },
  { nome: "aluguel",          cor: "#dc2626" },
  { nome: "mercado",          cor: "#ec4899" },
  { nome: "transporte",       cor: "#8b5cf6" },
  { nome: "lazer",            cor: "#f59e0b" },
  { nome: "saúde",            cor: "#06b6d4" },
  { nome: "educação",         cor: "#3b82f6" },
  { nome: "restaurante",      cor: "#ef4444" },
  { nome: "assinaturas",      cor: "#a855f7" },
  { nome: "investimento",     cor: "#10b981" },
  { nome: "reserva",          cor: "#22c55e" },
  { nome: "cartão de crédito",cor: "#8b5cf6" },
  { nome: "boletos",          cor: "#f97316" },
  { nome: "comissão",         cor: "#16a34a" },
  { nome: "vales",            cor: "#65a30d" },
];

// Hoje - transações do dia 9
export const HOJE = {
  dia: 9,
  mes: "dezembro",
  ano: 2026,
  movimentos: [
    { desc: "mercado - pão de açúcar",   val: -127.40, cat: "diário" },
    { desc: "uber",                       val: -18.65,  cat: "diário" },
    { desc: "café",                       val: -7.50,   cat: "diário" },
    { desc: "comissão projeto x",         val: 250.00,  cat: "entrada" },
  ],
};
