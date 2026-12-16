import { keepPunctuation } from "../i18n/typography";
import type { L10n } from "../i18n/config";

/**
 * The "atelier" drawings: generic appliances that come apart to explain what each part does.
 * Pure data (no three.js), shared by the server HTML, the WebGL scene and the posters.
 * They are teaching drawings: no brand, no model, never a product on sale.
 */
export type MachineId = "washer" | "ac" | "fridge" | "heater";
export type Part = { id: string; name: L10n; text: L10n };
export type Machine = {
  id: MachineId;
  title: L10n;
  intro: L10n;
  /** Categories whose page shows the drawing. */
  categories: string[];
  parts: Part[];
};

const L = (fr: string, ar: string): L10n => ({ fr: keepPunctuation(fr), ar });

export const MACHINES: Record<MachineId, Machine> = {
  washer: {
    id: "washer",
    title: L("Dans un lave-\u2060linge à hublot", "داخل غسالة بباب أمامي"),
    intro: L("Sept pièces font presque tout le travail, et presque tout le prix.", "سبع قطع تقوم بكل العمل تقريباً، وتصنع معظم الثمن."),
    categories: ["machines-a-laver"],
    parts: [
      { id: "panel", name: L("Bandeau de commande", "لوحة التحكم"), text: L("Sa carte électronique choisit l'eau, la chaleur et la vitesse pour chaque programme.", "بطاقتها الإلكترونية تحدد الماء والحرارة والسرعة لكل برنامج.") },
      { id: "door", name: L("Hublot", "الباب الزجاجي"), text: L("Le verre bombé repousse le linge vers le tambour, et un verrou bloque la porte pendant le lavage.", "زجاجه المقوّس يدفع الملابس نحو الأسطوانة، وقفل يمنع فتحه أثناء الغسيل.") },
      { id: "shell", name: L("Carrosserie", "الهيكل الخارجي"), text: L("Une tôle d'acier émaillée ou peinte : plus elle est rigide, moins la machine vibre.", "صفيحة فولاذ مطلية: كلما كانت صلبة قلّ اهتزاز الآلة.") },
      { id: "drum", name: L("Tambour", "الأسطوانة"), text: L("En inox percé : son volume fixe les kilos, ses aubes soulèvent le linge.", "من الإينوكس المثقوب: حجمها يحدد عدد الكيلوغرامات، وزعانفها ترفع الملابس.") },
      { id: "weight", name: L("Contrepoids", "ثقل التوازن"), text: L("Un bloc de béton qui garde la machine en place quand elle essore.", "كتلة خرسانية تثبّت الآلة في مكانها أثناء العصر.") },
      { id: "motor", name: L("Moteur", "المحرك"), text: L("À charbons ou inverter : c'est lui qui décide du bruit et d'une bonne part de l'usure.", "بالفحمات أو إنفرتر: هو الذي يحدد الضجيج وجزءاً كبيراً من التآكل.") },
      { id: "pump", name: L("Pompe de vidange", "مضخة التصريف"), text: L("Elle évacue l'eau sale ; son filtre se nettoie à la main, par l'avant.", "تُخرج الماء المتسخ، وفلترها يُنظّف باليد من الأمام.") },
    ],
  },
  ac: {
    id: "ac",
    title: L("Dans un climatiseur split", "داخل مكيف سبليت"),
    intro: L("Deux boîtiers, un seul circuit : la chaleur entre d'un côté et sort de l'autre.", "وحدتان ودارة واحدة: تدخل الحرارة من جهة وتخرج من الأخرى."),
    categories: ["climatiseurs"],
    parts: [
      { id: "cover", name: L("Façade intérieure", "الواجهة الداخلية"), text: L("Elle se soulève sans outil pour atteindre les filtres.", "تُرفع دون أدوات للوصول إلى الفلاتر.") },
      { id: "filters", name: L("Filtres à air", "فلاتر الهواء"), text: L("Ils arrêtent la poussière ; bouchés, ils font monter la consommation.", "توقف الغبار، وإذا انسدت ارتفع الاستهلاك.") },
      { id: "evaporator", name: L("Batterie froide", "المبادل البارد"), text: L("L'air de la pièce y laisse sa chaleur et son humidité.", "يترك هواء الغرفة فيه حرارته ورطوبته.") },
      { id: "turbine", name: L("Turbine", "المروحة الأسطوانية"), text: L("Un long rouleau à ailettes qui souffle l'air : sa finesse fait le silence.", "أسطوانة طويلة بزعانف تدفع الهواء، ودقة صنعها تصنع الهدوء.") },
      { id: "fan", name: L("Hélice extérieure", "مروحة الوحدة الخارجية"), text: L("Elle chasse dehors la chaleur retirée à la pièce.", "تطرد إلى الخارج الحرارة المسحوبة من الغرفة.") },
      { id: "compressor", name: L("Compresseur", "الضاغط"), text: L("Le cœur du circuit ; en version inverter, il ralentit au lieu de s'arrêter.", "قلب الدارة، وفي نسخة الإنفرتر يبطئ بدل أن يتوقف.") },
      { id: "condenser", name: L("Batterie chaude", "المبادل الساخن"), text: L("Des ailettes d'aluminium sur du cuivre : c'est ici que la chaleur sort.", "زعانف ألمنيوم على أنابيب نحاس: من هنا تخرج الحرارة.") },
    ],
  },
  fridge: {
    id: "fridge",
    title: L("Dans un réfrigérateur combiné", "داخل ثلاجة مركبة"),
    intro: L("Un réfrigérateur ne fabrique pas de froid : il sort la chaleur, et l'empêche de revenir.", "الثلاجة لا تصنع البرد، بل تُخرج الحرارة وتمنعها من العودة."),
    categories: ["refrigerateurs"],
    parts: [
      { id: "doors", name: L("Portes et joints", "الأبواب والمطاط"), text: L("Le joint aimanté garde le froid ; s'il est usé, le moteur tourne sans arrêt.", "المطاط المغناطيسي يحفظ البرودة، وإذا تآكل اشتغل المحرك دون توقف.") },
      { id: "shelves", name: L("Clayettes", "الرفوف"), text: L("En verre trempé, elles portent les plats lourds et arrêtent les coulures.", "من زجاج مقوّى، تتحمل الأطباق الثقيلة وتمنع تسرب السوائل.") },
      { id: "air", name: L("Évaporateur et ventilateur", "المبخّر والمروحة"), text: L("Le bloc No Frost : il souffle un air froid et sec sur tous les étages.", "وحدة نو فروست: تدفع هواء بارداً وجافاً نحو كل الرفوف.") },
      { id: "body", name: L("Caisse isolée", "الهيكل المعزول"), text: L("De la mousse entre deux parois : plus elle est épaisse, moins le moteur travaille.", "رغوة عازلة بين جدارين: كلما زاد سمكها قلّ عمل المحرك.") },
      { id: "condenser", name: L("Grille arrière", "الشبكة الخلفية"), text: L("Elle rend la chaleur à la cuisine : laissez-lui quelques centimètres d'air.", "تُخرج الحرارة إلى المطبخ: اترك خلفها بضعة سنتيمترات.") },
      { id: "compressor", name: L("Compresseur", "الضاغط"), text: L("La pièce la plus chère : elle fixe le bruit et la consommation.", "أغلى قطعة: هي التي تحدد الضجيج والاستهلاك.") },
    ],
  },
  heater: {
    id: "heater",
    title: L("Dans un chauffe-eau électrique", "داخل سخان ماء كهربائي"),
    intro: L("Une cuve, de quoi chauffer, et de quoi empêcher la rouille.", "خزان، وما يسخّن الماء، وما يمنع الصدأ."),
    categories: ["chauffe-eau"],
    parts: [
      { id: "jacket", name: L("Habillage", "الغلاف الخارجي"), text: L("Une tôle peinte qui protège l'isolant des chocs et de l'humidité.", "صفيحة مطلية تحمي العازل من الصدمات والرطوبة.") },
      { id: "foam", name: L("Isolant", "العازل"), text: L("Cette mousse garde l'eau chaude pendant des heures, courant coupé.", "هذه الرغوة تحفظ الماء ساخناً لساعات بعد قطع الكهرباء.") },
      { id: "tank", name: L("Cuve émaillée", "الخزان المطلي بالمينا"), text: L("Un émail cuit au four sépare l'acier de l'eau ; s'il casse, la cuve rouille.", "مينا مشوية في الفرن تفصل الفولاذ عن الماء، وإذا تشققت صدئ الخزان.") },
      { id: "element", name: L("Résistance", "المقاومة"), text: L("Elle chauffe l'eau ; le calcaire qui s'y dépose coûte de l'électricité.", "تسخّن الماء، والكلس المترسب عليها يزيد استهلاك الكهرباء.") },
      { id: "anode", name: L("Anode", "الأنود"), text: L("Une barre de magnésium qui s'use à la place de la cuve. Elle se remplace.", "قضيب مغنيسيوم يتآكل بدل الخزان، ويمكن تغييره.") },
      { id: "thermostat", name: L("Thermostat", "منظم الحرارة"), text: L("Il coupe la chauffe à la bonne température, et en cas de surchauffe.", "يوقف التسخين عند الحرارة المطلوبة وفي حالة السخونة الزائدة.") },
    ],
  },
};

export const machineForCategory = (slug: string): Machine | null => Object.values(MACHINES).find((m) => m.categories.includes(slug)) ?? null;
