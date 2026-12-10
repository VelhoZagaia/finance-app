import "./globals.css";
import Sidebar from "@/components/Sidebar";

export const metadata = {
  title: "finanças",
  description: "controle financeiro pessoal",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <div className="app">
          <Sidebar />
          <main className="main">{children}</main>
        </div>
      </body>
    </html>
  );
}
