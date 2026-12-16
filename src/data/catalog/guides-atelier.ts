import type { L10n } from "../../lib/i18n/config";
import type { BlogPost } from "../../lib/types";

const L = (fr: string, ar: string): L10n => ({ fr, ar });

/**
 * Guides written around the exploded drawings: what the parts inside an appliance change for the buyer. General knowledge only, no
 * claim about a product on sale. Loaded once by convex/catalogImport.ts; edited afterwards in Admin.
 */
export const atelierGuides: (BlogPost & { seo: { title: L10n; description: L10n } })[] = [
  {
    slug: "moteur-inverter-ou-a-charbons",
    title: L("Moteur inverter ou à charbons : ce que ça change", "محرك إنفرتر أم محرك بالفحمات: ما الفرق؟"),
    excerpt: L("Deux lave-linge identiques dehors, deux moteurs différents dedans. Voici ce que vous payez.", "غسالتان متشابهتان من الخارج ومحركان مختلفان في الداخل. هذا ما تدفع ثمنه."),
    cover: "/images/atelier/washer-open.webp",
    category: "machines-a-laver",
    readingMinutes: 3,
    publishedAt: Date.UTC(2026, 11, 16, 14),
    status: "published",
    seo: {
      title: L("Lave-linge inverter ou à charbons ?", "غسالة إنفرتر أم محرك عادي؟"),
      description: L("Moteur inverter ou à charbons : bruit, usure, consommation et prix. Ce qui change dans un lave-linge et dans quel cas payer plus cher.", "محرك إنفرتر أم بالفحمات؟ الضجيج والتآكل والاستهلاك والثمن: ما الذي يتغير داخل الغسالة ومتى يستحق الأمر أن تدفع أكثر."),
    },
    body: L(
      "## Le moteur à charbons\n\nDeux petits blocs de carbone, les charbons, frottent en permanence sur la partie qui tourne pour lui amener le courant. C'est simple et peu coûteux. En contrepartie, ils s'usent et font du bruit à l'essorage. Quand ils sont au bout, la machine ne tourne plus : un réparateur les remplace, la pièce est bon marché.\n\n## Le moteur inverter\n\nIci, rien ne frotte. Une carte électronique fait tourner le rotor avec un champ magnétique et règle sa vitesse au tour près. Le moteur est plus silencieux et s'use moins. Si la carte tombe en panne, la réparation coûte en revanche plus cher que deux charbons.\n\n## Et la courroie ?\n\nSur beaucoup de machines, une courroie relie le moteur au tambour. Sur d'autres, le moteur est fixé directement derrière la cuve : on parle d'entraînement direct. Il y a une pièce d'usure en moins, mais ce n'est pas obligatoire pour avoir un bon lave-linge.\n\n## Que choisir ?\n\n- Deux ou trois lessives par semaine, budget serré : un moteur classique fait très bien le travail.\n- Une lessive par jour, machine près d'une chambre ou d'un salon : l'inverter se justifie.\n- Dans tous les cas, regardez aussi la capacité et la vitesse d'essorage, qui comptent autant au quotidien.\n\n## La question à poser\n\nAvant d'acheter, demandez si les pièces de rechange du modèle se trouvent au Maroc. C'est souvent plus important que le type de moteur.",
      "## المحرك بالفحمات\n\nقطعتان صغيرتان من الكربون، تسميان الفحمات، تحتكان باستمرار بالجزء الدوار لإيصال الكهرباء إليه. الحل بسيط وغير مكلف، لكن الفحمات تتآكل وتحدث ضجيجاً أثناء العصر. عندما تنتهي تتوقف الآلة عن الدوران، فيغيّرها المصلّح وثمن القطعة قليل.\n\n## محرك الإنفرتر\n\nهنا لا يوجد احتكاك. بطاقة إلكترونية تدير المحرك بمجال مغناطيسي وتضبط سرعته بدقة. لذلك هو أهدأ وأقل تآكلاً. لكن إذا تعطلت البطاقة فإن إصلاحها أغلى من تغيير الفحمات.\n\n## وماذا عن الحزام؟\n\nفي كثير من الآلات يربط حزام مطاطي بين المحرك والأسطوانة. وفي آلات أخرى يثبّت المحرك مباشرة خلف الحوض، وهذا ما يسمى الدفع المباشر. تنقص بذلك قطعة معرضة للتآكل، لكنه ليس شرطاً لغسالة جيدة.\n\n## ماذا تختار؟\n\n- غسلتان أو ثلاث في الأسبوع وميزانية محدودة: المحرك العادي يقوم بالعمل جيداً.\n- غسلة كل يوم، والآلة قريبة من غرفة النوم أو الصالون: الإنفرتر يستحق الفرق.\n- في كل الحالات انتبه أيضاً إلى السعة وسرعة العصر، فهما بنفس الأهمية في الاستعمال اليومي.\n\n## السؤال الذي يجب طرحه\n\nقبل الشراء اسأل هل قطع غيار الموديل متوفرة في المغرب. هذا غالباً أهم من نوع المحرك.",
    ),
  },
  {
    slug: "no-frost-ou-froid-statique",
    title: L("No Frost ou froid statique : regardez derrière la paroi", "نو فروست أم تبريد عادي: انظر خلف الجدار"),
    excerpt: L("Un ventilateur et une petite résistance font toute la différence entre les deux systèmes.", "مروحة ومقاومة صغيرة تصنعان كل الفرق بين النظامين."),
    cover: "/images/atelier/fridge-open.webp",
    category: "refrigerateurs",
    readingMinutes: 3,
    publishedAt: Date.UTC(2026, 11, 16, 7),
    status: "published",
    seo: {
      title: L("No Frost ou froid statique : que choisir ?", "ثلاجة نو فروست أم عادية؟"),
      description: L("No Frost ou froid statique : comment le froid circule dans un réfrigérateur, qui doit dégivrer, et quel système convient à votre foyer.", "نو فروست أم تبريد عادي؟ كيف يتحرك البرد داخل الثلاجة، ومن يحتاج إلى إذابة الثلج، وأي نظام يناسب بيتك وميزانيتك."),
    },
    body: L(
      "## Le froid statique\n\nL'évaporateur, la partie froide du circuit, est collé contre la paroi. L'air froid descend tout seul, l'air tiède remonte. Le bas est donc plus froid que le haut. L'humidité se dépose sur la paroi : des gouttes côté réfrigérateur, du givre côté congélateur. Il faut dégivrer le congélateur de temps en temps.\n\n## Le No Frost\n\nL'évaporateur est caché derrière un panneau. Un ventilateur pousse l'air froid vers toutes les clayettes, et une petite résistance fait fondre le givre automatiquement. L'eau s'écoule dans un bac au-dessus du compresseur et s'évapore.\n\n## Ce que ça change chez vous\n\n- Température : plus régulière d'une clayette à l'autre avec le No Frost.\n- Entretien : pas de dégivrage à faire avec le No Frost.\n- Aliments : l'air ventilé dessèche un peu. Gardez les légumes dans leur bac et couvrez les plats.\n- Prix : le froid statique coûte moins cher et compte moins de pièces.\n\n## Le compresseur compte aussi\n\nC'est le moteur du froid, posé en bas à l'arrière. Un compresseur classique démarre et s'arrête. Un compresseur inverter ralentit au lieu de s'arrêter, ce qui limite les à-coups et le bruit.\n\n## Avant de commander\n\nLaissez quelques centimètres derrière l'appareil : la chaleur retirée à vos aliments doit bien sortir quelque part.",
      "## التبريد العادي\n\nالمبخّر، وهو الجزء البارد من الدارة، ملتصق بالجدار. الهواء البارد ينزل وحده والهواء الدافئ يصعد، لذلك يكون الأسفل أبرد من الأعلى. تتجمع الرطوبة على الجدار: قطرات في الثلاجة وثلج في المجمّد. ويجب إذابة ثلج المجمّد من حين لآخر.\n\n## نظام نو فروست\n\nالمبخّر مخفي خلف لوح. مروحة تدفع الهواء البارد نحو كل الرفوف، ومقاومة صغيرة تذيب الثلج تلقائياً. ينزل الماء إلى وعاء فوق الضاغط ثم يتبخر.\n\n## ما الذي يتغير في بيتك؟\n\n- الحرارة: أكثر انتظاماً بين الرفوف مع نو فروست.\n- الصيانة: لا حاجة لإذابة الثلج مع نو فروست.\n- الأطعمة: الهواء المتحرك يجففها قليلاً. ضع الخضر في درجها وغطّ الأطباق.\n- الثمن: التبريد العادي أرخص وقطعه أقل.\n\n## الضاغط مهم أيضاً\n\nهو محرك البرودة، ويوجد في الأسفل من الخلف. الضاغط العادي يشتغل ثم يتوقف، أما ضاغط الإنفرتر فيخفض سرعته بدل التوقف، وهذا يقلل الاهتزاز والضجيج.\n\n## قبل الطلب\n\nاترك بضعة سنتيمترات خلف الجهاز، فالحرارة المسحوبة من الأطعمة يجب أن تخرج من مكان ما.",
    ),
  },
  {
    slug: "chauffe-eau-les-pieces-qui-durent",
    title: L("Chauffe-eau électrique : les pièces qui décident de sa durée", "السخان الكهربائي: القطع التي تحدد عمره"),
    excerpt: L("Cuve, anode, résistance : trois pièces à connaître avant d'acheter, et à surveiller ensuite.", "الخزان والأنود والمقاومة: ثلاث قطع تعرّف عليها قبل الشراء وراقبها بعده."),
    cover: "/images/atelier/heater-open.webp",
    category: "chauffe-eau",
    readingMinutes: 3,
    publishedAt: Date.UTC(2026, 11, 16, 6),
    status: "published",
    seo: {
      title: L("Chauffe-eau : cuve, anode et résistance", "سخان الماء: الخزان والأنود والمقاومة"),
      description: L("Cuve émaillée, anode en magnésium, résistance et calcaire : ce qui use un chauffe-eau électrique et les contrôles simples pour le garder longtemps.", "خزان مطلي بالمينا وأنود المغنيسيوم والمقاومة والكلس: ما الذي يُتلف السخان الكهربائي وما المراقبة البسيطة ليدوم طويلاً."),
    },
    body: L(
      "## La cuve\n\nC'est un réservoir d'acier. Pour qu'il ne rouille pas, l'intérieur est recouvert d'un émail cuit au four, une sorte de verre. Plus cette couche est régulière, plus la cuve dure. Elle ne se répare pas : si la cuve perce, on change l'appareil.\n\n## L'anode\n\nC'est une barre de magnésium plongée dans l'eau. Elle se corrode à la place de l'acier : on dit qu'elle est sacrifiée. Quand il n'en reste presque rien, la cuve n'est plus protégée. Un contrôle tous les deux ans environ, plus souvent si l'eau est dure, évite bien des fuites.\n\n## La résistance\n\nElle chauffe l'eau. Le calcaire s'y dépose et forme une croûte : l'eau met plus de temps à chauffer et la facture monte. Un détartrage redonne vie à l'appareil. Sur certains modèles, la résistance est glissée dans un fourreau et se change sans vider la cuve.\n\n## Quel volume ?\n\n- Une personne : 30 à 50 litres.\n- Deux à trois personnes : 50 à 80 litres.\n- Famille de quatre ou cinq : 80 à 120 litres.\n\n## Sécurité\n\nLe groupe de sécurité laisse échapper quelques gouttes pendant la chauffe : c'est normal, ne le bouchez jamais. Faites raccorder l'appareil par un électricien, avec une prise de terre et un disjoncteur dédié.",
      "## الخزان\n\nهو وعاء من الفولاذ. وحتى لا يصدأ يُطلى من الداخل بطبقة مينا مشوية في الفرن، وهي نوع من الزجاج. كلما كانت الطبقة منتظمة طال عمر الخزان. وهو لا يُصلح: إذا ثُقب يجب تغيير الجهاز.\n\n## الأنود\n\nقضيب من المغنيسيوم مغمور في الماء، يتآكل بدل الفولاذ. عندما لا يبقى منه تقريباً شيء يفقد الخزان حمايته. مراقبته كل سنتين تقريباً، وأكثر إذا كان الماء كلسياً، تجنبك الكثير من التسربات.\n\n## المقاومة\n\nهي التي تسخن الماء. يترسب عليها الكلس ويكوّن قشرة، فيحتاج الماء وقتاً أطول وترتفع الفاتورة. إزالة الكلس تعيد للجهاز حيويته. وفي بعض الموديلات توضع المقاومة داخل غمد وتُغيّر دون إفراغ الخزان.\n\n## أي سعة؟\n\n- شخص واحد: من 30 إلى 50 لتراً.\n- شخصان أو ثلاثة: من 50 إلى 80 لتراً.\n- عائلة من أربعة أو خمسة: من 80 إلى 120 لتراً.\n\n## السلامة\n\nصمام الأمان يترك بضع قطرات أثناء التسخين: هذا طبيعي، لا تسده أبداً. واطلب من كهربائي تركيب الجهاز مع خط أرضي وقاطع خاص به.",
    ),
  },
];
