import { cn } from "@/lib/utils";

const tones = {
  solid: "bg-cobalt text-porcelain",
  notice: "bg-enamel text-navy",
  outline: "border border-line-strong text-navy bg-white",
} as const;

export function Badge({ tone = "outline", className, children }: { tone?: keyof typeof tones; className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex h-6 items-center rounded-[3px] px-2 text-[0.75rem] font-semibold", tones[tone], className)}>{children}</span>;
}
