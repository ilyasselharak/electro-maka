import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthForm } from "@/components/account/auth-form";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/server/locale";

export async function generateMetadata(): Promise<Metadata> {
  return { title: getDictionary(await getLocale()).account.signIn, robots: { index: false, follow: false } };
}

export default async function SignInPage() {
  const dict = getDictionary(await getLocale());
  return (
    <div className="container-x grid min-h-[80vh] place-items-center pb-24 pt-[calc(var(--header-h)+2.25rem)]">
      <div className="w-full max-w-md">
        <h1 className="mb-10 text-center text-headline font-semibold text-navy">{dict.account.title}</h1>
        <Suspense>
          <AuthForm />
        </Suspense>
      </div>
    </div>
  );
}
