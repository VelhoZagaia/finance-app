import { readDb } from "@/lib/db";
import PerfilPane from "@/components/PerfilPane";

export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  const db = await readDb();
  return (
    <div>
      <h1 className="page-title">editar perfil</h1>
      <PerfilPane perfil={db.perfil} />
    </div>
  );
}
