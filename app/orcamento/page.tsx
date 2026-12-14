import { readDb } from "@/lib/db";
import OrcamentoPane from "@/components/OrcamentoPane";

export const dynamic = "force-dynamic";

export default async function OrcamentoPage() {
  const db = await readDb();
  return (
    <div>
      <h1 className="page-title">previsão de orçamento diário</h1>
      <OrcamentoPane gastos={db.gastosVariaveis} diasPrevisao={db.settings.diasPrevisao} />
    </div>
  );
}
