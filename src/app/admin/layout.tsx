import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import "../globals.css";
import { AdminShell } from "@/components/admin/shell";
import { ConvexProvider } from "@/components/providers/convex";
import { I18nProvider } from "@/components/providers/i18n";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { SITE } from "@/lib/site";

const latin = IBM_Plex_Sans({ subsets: ["latin", "latin-ext"], weight: ["400", "500", "600", "700"], variable: "--font-latin", display: "swap" });

export const metadata: Metadata = { metadataBase: new URL(SITE.url), title: { default: "Administration", template: "%s · Electro Maka Admin" }, robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" dir="ltr" className={latin.variable}>
      <body className="min-h-dvh bg-chaux antialiased">
        <I18nProvider locale="fr" dict={getDictionary("fr")}>
          <ConvexProvider>
            <AdminShell>{children}</AdminShell>
          </ConvexProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
