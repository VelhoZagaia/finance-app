import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { projectHorizonte, todayISO, previsaoDiaria } from "@/lib/calc";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const mesesParam = searchParams.get("meses");
  const meses = mesesParam ? Math.max(1, Math.min(961, parseInt(mesesParam, 10))) : 12;

  try {
    const db = await readDb();
    const hoje = todayISO();
    const limite = db.settings.limiteAmarelo;
    const { meses: mesesLabels, dias, matriz, diasPorMes, anoMes } = projectHorizonte(
      db.entries,
      db.settings,
      hoje,
      meses,
      31,
      previsaoDiaria(db.gastosVariaveis, db.settings.diasPrevisao)
    );

    return NextResponse.json({ meses: mesesLabels, dias, matriz, diasPorMes, anoMes, hoje, limite });
  } catch (error) {
    console.error("Erro ao buscar horizonte:", error);
    return NextResponse.json({ error: "Erro interno" }, { status: 500 });
  }
}