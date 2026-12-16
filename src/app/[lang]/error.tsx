"use client";

import { buttonClass } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-x grid min-h-[70vh] content-center justify-items-start pt-[var(--header-h)]">
      <h1 className="text-headline font-semibold text-navy">Une erreur est survenue</h1>
      <p className="text-headline font-semibold text-navy" lang="ar" dir="rtl">حدث خطأ</p>
      <button type="button" onClick={reset} className={buttonClass("primary", "md", "mt-6")}>Réessayer · أعد المحاولة</button>
    </div>
  );
}
