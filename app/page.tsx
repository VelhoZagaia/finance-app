import SaldosPage from "./saldos/page";

export const dynamic = "force-dynamic";

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<{ de?: string; ate?: string }>;
}) {
  return <SaldosPage searchParams={searchParams} />;
}
