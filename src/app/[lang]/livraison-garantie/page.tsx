import type { Metadata } from "next";
import { PageIntro } from "@/components/catalog/catalog-view";
import { feeKnown } from "@/lib/delivery";
import { isLocale } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMAD } from "@/lib/money";
import { getBootstrap } from "@/server/catalog";
import { getLocale } from "@/server/locale";
import { pageMetadata } from "@/server/metadata";

export async function generateMetadata({ params }: PageProps<"/[lang]/livraison-garantie">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : "ar";
  return pageMetadata({
    locale,
    path: "/livraison-garantie",
    title: locale === "ar" ? "التوصيل والضمان في المغرب" : "Livraison et garantie au Maroc",
    description:
      locale === "ar"
        ? "كيف تصلك طلبيتك من إلكترو ماكا: المدن، تأكيد رسوم التوصيل قبل الإرسال، الدفع عند الاستلام، الضمان وما يجب فحصه عند وصول الجهاز."
        : "Comment votre commande arrive : villes, frais confirmés avant l'envoi, paiement à la réception, garantie et points à vérifier devant le livreur.",
  });
}

export default async function DeliveryPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const { deliveryZones: zones, settings } = await getBootstrap();
  const ar = locale === "ar";
  const confirmed = zones.length > 0 && zones.every((z) => feeKnown(settings, z));
  const rows: [string, string][] = [
    ...(settings.codEnabled ? [[ar ? "الدفع" : "Paiement", ar ? "تدفع نقداً عند الاستلام، عندما يكون الجهاز أمامك." : "Vous payez en espèces à la réception, quand l'appareil est devant vous."] as [string, string]] : []),
    [
      ar ? "عند وصول الجهاز" : "Quand l'appareil arrive",
      ar ? "افحص الجهاز مع الموصّل لحظة وصوله. إذا رأيت ضرراً، سجّله في الحين والتقط صوراً." : "Regardez l'appareil avec le livreur dès son arrivée. S'il est abîmé, notez-le tout de suite et prenez des photos.",
    ],
    [
      ar ? "الضمان" : "Garantie",
      ar ? "إذا كان الجهاز مضموناً تجد المدة في صفحته. احتفظ بالفاتورة والعلبة: ستحتاجهما عند أي طلب." : "Quand un appareil est garanti, la durée est écrite sur sa fiche. Gardez la facture et l'emballage : ils vous seront demandés.",
    ],
  ];
  return (
    <div className="container-x pb-24 pt-[calc(var(--header-h)+2.25rem)]">
      <PageIntro title={dict.footer.delivery} />
      <div className="grid gap-x-16 gap-y-14 lg:grid-cols-2">
        <section aria-labelledby="zones">
          <h2 id="zones" className="text-title font-semibold text-navy">{confirmed ? (ar ? "المدن والرسوم" : "Villes et frais") : ar ? "المدن" : "Villes"}</h2>
          {confirmed ? (
            <table className="mt-5 w-full bg-white text-[0.97rem]">
              <thead>
                <tr className="border-b border-line-strong">
                  <th className="p-3 text-start font-semibold">{dict.checkout.city}</th>
                  <th className="p-3 text-start font-semibold">{dict.checkout.deliveryFee}</th>
                  <th className="p-3 text-start font-semibold">{ar ? "المدة" : "Délai"}</th>
                </tr>
              </thead>
              <tbody>
                {zones.map((z) => (
                  <tr key={z.id} className="border-b border-line">
                    <td className="p-3 font-medium text-navy">{z.city[locale]}</td>
                    <td className="p-3 tabular-nums">
                      {z.fee === 0 ? dict.checkout.free : formatMAD(z.fee, locale)}
                      {z.freeFrom ? <span className="block text-[0.85rem] text-ink-500">{ar ? "مجاني ابتداءً من" : "Offerte dès"} {formatMAD(z.freeFrom, locale)}</span> : null}
                    </td>
                    <td className="p-3">{z.days[locale]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <>
              <p className="mt-3 max-w-[60ch] leading-relaxed text-ink-600">{dict.checkout.feePendingText}</p>
              <ul className="mt-5 grid grid-cols-2 border-t border-line-strong sm:grid-cols-3">
                {zones.map((z) => (
                  <li key={z.id} className="border-b border-line py-2.5 font-medium text-navy">{z.city[locale]}</li>
                ))}
              </ul>
            </>
          )}
        </section>
        <dl className="space-y-8">
          {rows.map(([q, a]) => (
            <div key={q}>
              <dt className="text-title font-semibold text-navy">{q}</dt>
              <dd className="mt-3 max-w-[60ch] leading-relaxed text-ink-600">{a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
