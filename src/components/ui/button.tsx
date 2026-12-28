import { cn } from "@/lib/utils";
import Link from "next/link";
import type { ComponentProps } from "react";

type Variant = "primary" | "outline" | "ghost" | "light" | "onFes" | "whatsapp" | "link";
type Size = "sm" | "md" | "lg" | "icon";

const base =
  "relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-[4px] font-semibold transition-colors duration-200 disabled:pointer-events-none disabled:opacity-45";

const variants: Record<Variant, string> = {
  primary: "bg-fes text-chaux hover:bg-fes-700",
  outline: "border-2 border-fes text-fes hover:bg-fes hover:text-chaux",
  ghost: "text-ink hover:bg-menthe",
  light: "bg-chaux text-ink hover:bg-white",
  onFes: "border-2 border-chaux/70 text-chaux hover:border-chaux hover:bg-chaux hover:text-ink",
  whatsapp: "bg-[#1f7a4d] text-white hover:bg-[#14593a]",
  link: "text-fes underline-offset-4 hover:underline px-0",
};

const sizes: Record<Size, string> = {
  sm: "h-11 px-4 text-[0.9rem]",
  md: "h-12 px-6 text-[0.95rem]",
  lg: "h-14 px-7 text-[1rem]",
  icon: "h-11 w-11",
};

export function buttonClass(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], variant === "link" ? "h-auto" : sizes[size], className);
}

export function Button({ variant, size, className, ...props }: ComponentProps<"button"> & { variant?: Variant; size?: Size }) {
  return <button type="button" className={buttonClass(variant, size, className)} {...props} />;
}

export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & { variant?: Variant; size?: Size }) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
