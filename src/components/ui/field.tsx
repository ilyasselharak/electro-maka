import { cn } from "@/lib/utils";
import type { ComponentProps, ReactNode } from "react";

export const inputClass =
  "block w-full rounded-[4px] border border-line-strong bg-white px-4 text-[1rem] text-ink placeholder:text-ink-500/70 transition-colors focus:border-cobalt focus:outline-3 focus:outline-cobalt/25 focus-visible:outline-offset-0 aria-[invalid=true]:border-danger";

export function Field({ label, hint, error, children, htmlFor, className }: { label: ReactNode; hint?: ReactNode; error?: string | null; children: ReactNode; htmlFor: string; className?: string }) {
  return (
    <div className={cn("space-y-2", className)}>
      <label htmlFor={htmlFor} className="block text-[0.92rem] font-semibold text-navy">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${htmlFor}-error`} role="alert" className="text-[0.8rem] font-medium text-danger">
          {error}
        </p>
      ) : hint ? (
        <p id={`${htmlFor}-hint`} className="text-[0.85rem] text-ink-500">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(inputClass, "h-12", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(inputClass, "min-h-24 py-3", className)} {...props} />;
}

export function Select({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <select className={cn(inputClass, "h-12 appearance-none bg-[length:12px] bg-[right_1rem_center] bg-no-repeat pe-10 rtl:bg-[left_1rem_center]", className)} style={{ backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8'><path d='M1 1l5 5 5-5' fill='none' stroke='%230B1636' stroke-width='1.5'/></svg>\")" }} {...props}>
      {children}
    </select>
  );
}
