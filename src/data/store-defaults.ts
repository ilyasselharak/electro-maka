import type { L10n } from "../lib/i18n/config";
import type { Collection, DeliveryZone, SiteSettings } from "../lib/types";

const L = (fr: string, ar: string): L10n => ({ fr, ar });

/**
 * First-run values, written once by `convex/catalogImport.ts` and edited afterwards in Admin.
 * Nothing here may state a fact the owner has not confirmed: contact details are empty (buttons and
 * markup stay hidden) and every delivery fee is a placeholder that checkout never charges.
 */
export const defaultSettings: SiteSettings = {
  whatsapp: "",
  phone: "",
  email: "",
  address: "",
  codEnabled: true,
  whatsappOrderEnabled: true,
  bankTransferEnabled: false,
  deliveryConfirmed: false,
  announcement: L("", ""),
  analytics: {},
};

/** Shown instead of a delay until the owner saves the city in Admin → Livraison. */
export const PLACEHOLDER_DAYS = L("À confirmer", "يُؤكَّد لاحقاً");

const CITIES: [id: string, fr: string, ar: string][] = [
  ["casablanca", "Casablanca", "الدار البيضاء"],
  ["rabat", "Rabat", "الرباط"],
  ["sale", "Salé", "سلا"],
  ["temara", "Témara", "تمارة"],
  ["mohammedia", "Mohammedia", "المحمدية"],
  ["kenitra", "Kénitra", "القنيطرة"],
  ["marrakech", "Marrakech", "مراكش"],
  ["fes", "Fès", "فاس"],
  ["meknes", "Meknès", "مكناس"],
  ["tanger", "Tanger", "طنجة"],
  ["tetouan", "Tétouan", "تطوان"],
  ["agadir", "Agadir", "أكادير"],
  ["el-jadida", "El Jadida", "الجديدة"],
  ["safi", "Safi", "آسفي"],
  ["settat", "Settat", "سطات"],
  ["beni-mellal", "Béni Mellal", "بني ملال"],
  ["nador", "Nador", "الناظور"],
  ["oujda", "Oujda", "وجدة"],
  ["autre", "Autre ville", "مدينة أخرى"],
];

/** `placeholder: true` = fee and delay not confirmed. Saving the city in Admin clears the flag. */
export const defaultZones: DeliveryZone[] = CITIES.map(([id, fr, ar]) => ({
  id,
  city: L(fr, ar),
  fee: 0,
  freeFrom: null,
  days: PLACEHOLDER_DAYS,
  cod: true,
  active: true,
  placeholder: true,
}));

export const defaultCollections: Collection[] = [
  { slug: "ete", season: "ete", title: L("Avant les grandes chaleurs", "قبل موجة الحر"), text: L("Climatiseurs, ventilateurs et froid.", "مكيفات ومراوح وأجهزة التبريد."), image: "/images/catalog/categories/climatiseurs.webp" },
  { slug: "hiver", season: "hiver", title: L("Pour passer l'hiver", "لفصل الشتاء"), text: L("Chauffages et eau chaude.", "التدفئة والماء الساخن."), image: "/images/catalog/categories/chauffages.webp" },
  { slug: "ramadan", season: "ramadan", title: L("La cuisine du ftour", "مطبخ الفطور"), text: L("Pétrins, fours, blenders et friteuses à air.", "عجانات وأفران وخلاطات وقلايات هوائية."), image: "/images/catalog/categories/robots-petrins.webp" },
];

/** Home page sections. "newsletter" is off until someone actually writes it. */
export const defaultHomeSections = [
  { key: "hero", enabled: true, order: 1 },
  { key: "categories", enabled: true, order: 2 },
  { key: "featured", enabled: true, order: 3 },
  { key: "inside", enabled: true, order: 4 },
  { key: "collections", enabled: true, order: 5 },
  { key: "bestsellers", enabled: true, order: 6 },
  { key: "new", enabled: true, order: 7 },
  { key: "offers", enabled: true, order: 8 },
  { key: "guides", enabled: true, order: 9 },
  { key: "brands", enabled: true, order: 10 },
  { key: "services", enabled: true, order: 11 },
  { key: "newsletter", enabled: false, order: 12 },
];
