import Link from "next/link";
import { buttonClass } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="container-x grid min-h-[80vh] content-center pt-[var(--header-h)]">
      <h1 className="text-headline font-semibold text-navy">Page introuvable</h1>
      <p className="text-headline font-semibold text-navy" lang="ar" dir="rtl">الصفحة غير موجودة</p>
      <p className="mt-4 max-w-md text-ink-600">Cette page n&apos;existe pas ou a été déplacée.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/fr" className={buttonClass("primary")}>Accueil</Link>
        <Link href="/" className={buttonClass("outline")}>الرئيسية</Link>
      </div>
    </div>
  );
}
