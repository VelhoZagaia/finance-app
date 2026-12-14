import "./globals.css";
import Sidebar from "@/components/Sidebar";
import AppShell from "@/components/AppShell";
import AddModalProvider from "@/components/AddModalProvider";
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
        <AddModalProvider caixinhas={db.caixinhas}>
          <div className="app">
            <Sidebar />
            <AppShell fontSize={db.settings.fontSize}>{children}</AppShell>
          </div>
        </AddModalProvider>
      </body>
    </html>
  );
}