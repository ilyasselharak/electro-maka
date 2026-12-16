"use client";

import { useMutation, useQuery } from "convex/react";
import { ArrowDown, ArrowUp, Eye, EyeOff, RefreshCw } from "lucide-react";
import { useRef, useState } from "react";
import { api } from "../../../../convex/_generated/api";
import { Btn, Card, PageHeader, TableSkeleton, useSave } from "@/components/admin/ui";
import { cn } from "@/lib/utils";

const NAMES: Record<string, string> = {
  hero: "Machine démontée en 3D", categories: "Rayons", featured: "Sélection (produits mis en avant)", inside: "Ce qui fait le prix", collections: "Sélections de saison",
  bestsellers: "Meilleures ventes (produits cochés)", new: "Nouveautés (produits cochés)", offers: "Offres (anciens prix réels)", guides: "Guides d'achat", brands: "Marques", services: "Livraison, paiement, garantie", newsletter: "Lettre d'information",
};

type Section = { key: string; enabled: boolean; order: number; items?: string[] };

export default function HomeEditor() {
  const rows = useQuery(api.admin.content.homeSections, {});
  if (!rows) return <TableSkeleton />;
  return <Editor initial={rows.map(({ key, enabled, order, items }) => ({ key, enabled, order, items }))} />;
}

function Editor({ initial }: { initial: Section[] }) {
  const save = useMutation(api.admin.content.saveHomeSections);
  const { run, busy } = useSave();
  const [sections, setSections] = useState<Section[]>(initial);
  const frame = useRef<HTMLIFrameElement>(null);
  const move = (i: number, d: number) => {
    const next = [...sections];
    [next[i], next[i + d]] = [next[i + d], next[i]];
    setSections(next.map((s, k) => ({ ...s, order: k + 1 })));
  };
  return (
    <>
      <PageHeader
        title="Page d'accueil"
        subtitle="Ordre et visibilité des sections. Une section sans contenu réel reste masquée. Aperçu en direct après enregistrement."
        actions={<Btn disabled={busy} onClick={() => run(() => save({ sections }), "Page d'accueil publiée").then(() => frame.current?.contentWindow?.location.reload())}>Publier</Btn>}
      />
      <div className="grid gap-6 2xl:grid-cols-[440px_1fr]">
        <div className="space-y-6">
          <Card title="Sections">
            <ol className="space-y-1.5">
              {sections.map((s, i) => (
                <li key={s.key} className={cn("flex items-center gap-2 border px-3 py-2 text-sm", s.enabled ? "border-line bg-white/50" : "border-dashed border-line text-ink-500")}>
                  <span className="w-6 text-xs tabular-nums text-ink-500">{i + 1}</span>
                  <span className="flex-1 font-medium">{NAMES[s.key] ?? s.key}</span>
                  <button type="button" aria-label="Monter" disabled={i === 0} onClick={() => move(i, -1)} className="p-1 disabled:opacity-30"><ArrowUp className="h-4 w-4" /></button>
                  <button type="button" aria-label="Descendre" disabled={i === sections.length - 1} onClick={() => move(i, 1)} className="p-1 disabled:opacity-30"><ArrowDown className="h-4 w-4" /></button>
                  <button type="button" aria-label={s.enabled ? "Masquer" : "Afficher"} onClick={() => setSections(sections.map((x) => (x.key === s.key ? { ...x, enabled: !x.enabled } : x)))} className="p-1">{s.enabled ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}</button>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <Card title="Aperçu" actions={<Btn tone="ghost" onClick={() => frame.current?.contentWindow?.location.reload()}><RefreshCw className="h-4 w-4" /></Btn>}>
          <div className="relative h-[75vh] overflow-hidden border border-line">
            <iframe ref={frame} src="/fr" title="Aperçu de la page d'accueil" className="absolute left-0 top-0 h-[166%] w-[166%] origin-top-left scale-[0.6]" />
          </div>
        </Card>
      </div>
    </>
  );
}
