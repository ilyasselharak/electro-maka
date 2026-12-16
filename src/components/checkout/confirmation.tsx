"use client";

import { isRealPhone } from "@/lib/contact";
import { useQuery } from "convex/react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { api } from "../../../convex/_generated/api";
import { WhatsAppIcon } from "@/components/product/actions";
import { convexConfigured } from "@/components/providers/convex";
import { useI18n } from "@/components/providers/i18n";
import { buttonClass } from "@/components/ui/button";
import { orderToken } from "@/lib/checkout-session";
import { formatMAD } from "@/lib/money";
import { useHydrated } from "@/lib/stores";

export function Confirmation({ whatsapp }: { whatsapp: string }) {
  const sp = useSearchParams();
  const n = sp.get("n") ?? "";
  const hydrated = useHydrated();
  const tk = hydrated ? orderToken(n) : "";
  if (!convexConfigured || !n || !tk) return <Done number={n} whatsapp={whatsapp} order={null} />;
  return <Loaded number={n} token={tk} whatsapp={whatsapp} />;
}

function Loaded({ number, token, whatsapp }: { number: string; token: string; whatsapp: string }) {
  const order = useQuery(api.orders.confirmation, { number, token });
  if (order === undefined) return <div className="skeleton mx-auto h-80 max-w-2xl" aria-busy="true" />;
  return <Done number={number} whatsapp={whatsapp} order={order} />;
}

function Done({ number, whatsapp, order }: { number: string; whatsapp: string; order: { items: { name: string; qty: number; unitPrice: number; image: string; sku: string }[]; subtotal: number; discount: number; deliveryFee: number; deliveryPending: boolean; total: number; firstName: string; city: string } | null }) {
  const { dict, locale, href } = useI18n();
  const msg = encodeURIComponent(`${locale === "ar" ? "مرحباً، رقم طلبي" : "Bonjour, ma commande n°"} ${number}`);
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="text-headline font-semibold text-navy">
        {dict.confirmation.title}
      </h1>
      {number && (
        <p className="mt-4 text-ink-600">
          {dict.confirmation.number} <strong className="font-semibold text-navy" dir="ltr">{number}</strong>
        </p>
      )}
      <p className="mt-3 max-w-[60ch] text-ink-600">{dict.confirmation.text}</p>
      {order && (
        <div className="mt-8 rounded-[6px] border border-line bg-white p-5 sm:p-6">
          <ul className="divide-y divide-line">
            {order.items.map((i) => (
              <li key={i.sku} className="flex items-center gap-4 py-3">
                <span className="relative h-16 w-16 shrink-0">{i.image && <Image src={i.image} alt="" fill sizes="64px" className="object-contain" />}</span>
                <span className="flex-1 text-sm text-navy">{i.name} × {i.qty}</span>
                <span className="text-sm font-semibold tabular-nums">{formatMAD(i.unitPrice * i.qty, locale)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-4 space-y-1.5 border-t border-line pt-4 text-sm">
            <div className="flex justify-between"><dt>{dict.checkout.deliveryFee} · {order.city}</dt><dd>{order.deliveryPending ? dict.checkout.feePending : order.deliveryFee === 0 ? dict.checkout.free : formatMAD(order.deliveryFee, locale)}</dd></div>
            {order.discount > 0 && <div className="flex justify-between"><dt>{dict.checkout.discount}</dt><dd>−{formatMAD(order.discount, locale)}</dd></div>}
            <div className="flex justify-between text-base font-semibold text-navy"><dt>{order.deliveryPending ? dict.checkout.totalPending : dict.checkout.total}</dt><dd>{formatMAD(order.total, locale)}</dd></div>
          </dl>
        </div>
      )}
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href={href("/")} className={buttonClass("primary", "md")}>{dict.confirmation.back}</Link>
        {isRealPhone(whatsapp) && (
          <a href={`https://wa.me/${whatsapp.replace(/\D/g, "")}?text=${msg}`} target="_blank" rel="noopener noreferrer" className={buttonClass("whatsapp", "md")}>
            <WhatsAppIcon className="h-[18px] w-[18px]" /> {dict.confirmation.whatsapp}
          </a>
        )}
      </div>
    </div>
  );
}
