import "./globals.css";
import Sidebar from "@/components/Sidebar";
import AppShell from "@/components/AppShell";
import { readDb } from "@/lib/db";

export const metadata = {
  title: "finanças",
  description: "controle financeiro pessoal",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const db = await readDb();
  return (
    <html lang="pt-BR">
      <body>
        <AppShell fontSize={db.settings.fontSize}>
          <Sidebar />
          <main className="main">{children}</main>
        </AppShell>
      </body>
    </html>
  );
}
