"use client";

import { useQuery } from "convex/react";
import {
  BarChart3, Boxes, FileText, Gauge, Home, Image as ImageIcon, LogOut, Megaphone, Menu, MessageSquare, Package, ScrollText, Search, Settings, ShoppingCart, Tags, Truck, Upload, Users, UserCog, X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useState } from "react";
import { api } from "../../../convex/_generated/api";
import { Logo } from "@/components/brand/logo";
import { convexConfigured } from "@/components/providers/convex";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { ToastProvider } from "./ui";

export type Perm = "orders" | "catalog" | "inventory" | "customers" | "promotions" | "delivery" | "content" | "analytics" | "reviews" | "users" | "settings" | "import" | "audit";

const NAV: { group: string; items: { href: string; label: string; icon: typeof Gauge; perm: Perm }[] }[] = [
  {
    group: "Ventes",
    items: [
      { href: "/admin", label: "Tableau de bord", icon: Gauge, perm: "analytics" },
      { href: "/admin/commandes", label: "Commandes", icon: ShoppingCart, perm: "orders" },
      { href: "/admin/clients", label: "Clients", icon: Users, perm: "customers" },
      { href: "/admin/analytique", label: "Analytique", icon: BarChart3, perm: "analytics" },
    ],
  },
  {
    group: "Catalogue",
    items: [
      { href: "/admin/produits", label: "Produits", icon: Package, perm: "catalog" },
      { href: "/admin/inventaire", label: "Inventaire", icon: Boxes, perm: "inventory" },
      { href: "/admin/categories", label: "Catégories & marques", icon: Tags, perm: "catalog" },
      { href: "/admin/import", label: "Import catalogue", icon: Upload, perm: "import" },
    ],
  },
  {
    group: "Marketing",
    items: [
      { href: "/admin/promotions", label: "Promotions", icon: Megaphone, perm: "promotions" },
      { href: "/admin/livraison", label: "Livraison & paiement", icon: Truck, perm: "delivery" },
      { href: "/admin/accueil", label: "Page d'accueil", icon: Home, perm: "content" },
      { href: "/admin/medias", label: "Médias", icon: ImageIcon, perm: "content" },
      { href: "/admin/blog", label: "Blog & guides", icon: FileText, perm: "content" },
      { href: "/admin/seo", label: "SEO", icon: Search, perm: "content" },
      { href: "/admin/avis", label: "Avis clients", icon: MessageSquare, perm: "reviews" },
    ],
  },
  {
    group: "Système",
    items: [
      { href: "/admin/utilisateurs", label: "Utilisateurs & rôles", icon: UserCog, perm: "users" },
      { href: "/admin/parametres", label: "Paramètres", icon: Settings, perm: "settings" },
      { href: "/admin/journal", label: "Journal d'audit", icon: ScrollText, perm: "audit" },
    ],
  },
];

function Gate({ children }: { children: React.ReactNode }) {
  const me = useQuery(api.admin.system.me, {});
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  if (me === undefined)
    return (
      <div className="grid min-h-dvh place-items-center">
        <span className="h-px w-24 animate-pulse bg-cobalt" />
      </div>
    );
  if (!me || me.role === "customer")
    return (
      <div className="grid min-h-dvh place-items-center p-6 text-center">
        <div className="max-w-sm">
          <Logo className="text-lg" />
          <h1 className="mt-8 text-xl font-medium text-navy">{me ? "Accès réservé à l'équipe" : "Connexion requise"}</h1>
          <p className="mt-3 text-sm text-ink-600">{me ? "Votre compte n'a pas de rôle d'administration. Un administrateur peut vous l'attribuer." : "Connectez-vous avec un compte d'équipe."}</p>
          <a href={`/fr/connexion?next=${encodeURIComponent(pathname)}`} className="mt-6 inline-flex h-11 items-center bg-cobalt px-6 text-sm font-semibold text-porcelain">Se connecter</a>
        </div>
      </div>
    );
  const perms = new Set(me.permissions as Perm[]);
  const nav = (
    <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-6" aria-label="Administration">
      {NAV.map((g) => {
        const items = g.items.filter((i) => perms.has(i.perm));
        if (!items.length) return null;
        return (
          <div key={g.group}>
            <p className="px-3 text-[0.65rem] font-bold text-porcelain/40">{g.group}</p>
            <ul className="mt-2 space-y-0.5">
              {items.map((i) => {
                const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
                return (
                  <li key={i.href}>
                    <Link href={i.href} onClick={() => setOpen(false)} aria-current={active ? "page" : undefined} className={cn("flex items-center gap-3 px-3 py-2 text-[0.84rem] transition", active ? "bg-porcelain/10 text-porcelain" : "text-porcelain/65 hover:bg-porcelain/5 hover:text-porcelain")}>
                      <i.icon className="h-4 w-4" strokeWidth={1.6} />
                      {i.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
  const footer = (
    <div className="border-t border-porcelain/10 p-4 text-xs text-porcelain/60">
      <p className="truncate font-semibold text-porcelain">{me.name}</p>
      <p className="truncate">{me.email} · {me.role}</p>
      <div className="mt-3 flex gap-3">
        <Link href="/fr" className="hover:text-porcelain">Voir la boutique ↗</Link>
        <button type="button" onClick={() => authClient.signOut().then(() => router.push("/fr"))} className="inline-flex items-center gap-1 hover:text-porcelain">
          <LogOut className="h-3 w-3" /> Déconnexion
        </button>
      </div>
    </div>
  );
  return (
    <div className="lg:grid lg:min-h-dvh lg:grid-cols-[250px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col bg-cobalt lg:flex">
        <div className="flex h-16 items-center px-6"><Link href="/admin"><Logo /></Link></div>
        {nav}
        {footer}
      </aside>
      <div className="flex h-14 items-center justify-between bg-cobalt px-4 lg:hidden">
        <Logo />
        <button type="button" onClick={() => setOpen(true)} className="text-porcelain" aria-label="Menu"><Menu className="h-5 w-5" /></button>
      </div>
      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="flex w-72 flex-col bg-cobalt">
            <div className="flex h-14 items-center justify-between px-4"><Logo /><button type="button" onClick={() => setOpen(false)} className="text-porcelain" aria-label="Fermer"><X className="h-5 w-5" /></button></div>
            {nav}
            {footer}
          </div>
          <button type="button" aria-label="Fermer" className="flex-1 bg-black/40" onClick={() => setOpen(false)} />
        </div>
      )}
      <main className="min-w-0 px-4 py-8 sm:px-8 lg:px-10">{children}</main>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  if (!convexConfigured)
    return (
      <div className="grid min-h-dvh place-items-center p-8 text-center">
        <div className="max-w-md">
          <Logo className="text-lg" />
          <h1 className="mt-8 text-xl font-medium text-navy">Base de données non configurée</h1>
          <p className="mt-3 text-sm text-ink-600">Définissez NEXT_PUBLIC_CONVEX_URL (déploiement Convex Electro Maka) pour activer l&apos;administration.</p>
        </div>
      </div>
    );
  return (
    <ToastProvider>
      <Suspense fallback={<div className="grid min-h-dvh place-items-center"><span className="h-px w-24 animate-pulse bg-cobalt" /></div>}>
        <Gate>{children}</Gate>
      </Suspense>
    </ToastProvider>
  );
}
