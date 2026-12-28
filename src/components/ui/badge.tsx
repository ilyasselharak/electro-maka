import { cn } from "@/lib/utils";

const tones = {
  solid: "bg-fes text-chaux",
  notice: "bg-safran text-ink",
  outline: "border border-line-strong text-ink bg-white",
  cachet: "bg-cachet text-white",
  menthe: "bg-menthe text-fes",
} as const;

export function Badge({ tone = "outline", className, children }: { tone?: keyof typeof tones; className?: string; children: React.ReactNode }) {
  return <span className={cn("inline-flex h-6 items-center rounded-[3px] px-2 text-[0.75rem] font-semibold", tones[tone], className)}>{children}</span>;
}
