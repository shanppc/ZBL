import Link from "next/link";
import { Building2Icon } from "@/components/Icons";

export default function ZblLogo({
  href = "/",
  variant = "light",
  showSubtitle = true,
}) {
  const isDarkSurface = variant === "dark";

  const content = (
    <span className="inline-flex items-center gap-3 select-none">
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-lg border ${
          isDarkSurface
            ? "bg-white/10 border-white/15 text-white"
            : "bg-[#142D4E] border-[#142D4E] text-white"
        }`}
      >
        <Building2Icon className="h-5 w-5" />
      </span>
      <span className="flex flex-col leading-none">
        <span
          className={`text-base font-bold tracking-tight ${
            isDarkSurface ? "text-white" : "text-[#142D4E]"
          }`}
        >
          ZBL
        </span>
        {showSubtitle && (
          <span
            className={`text-[11px] font-medium tracking-wide ${
              isDarkSurface ? "text-slate-300" : "text-[#64748B]"
            }`}
          >
            Zeeshan Bank Limited
          </span>
        )}
      </span>
    </span>
  );

  if (!href) return content;

  return (
    <Link href={href} className="inline-flex items-center focus:outline-none">
      {content}
    </Link>
  );
}
