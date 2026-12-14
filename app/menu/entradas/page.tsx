import { readDb } from "@/lib/db";
import EntradasList from "@/components/EntradasList";

export const dynamic = "force-dynamic";

export default async function EntradasPage() {
  const db = await readDb();
  const entries = [...db.entries].reverse();
  return <EntradasList entries={entries} />;
}
