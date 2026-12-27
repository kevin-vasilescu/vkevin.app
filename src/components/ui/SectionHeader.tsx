"use client";

import { TextMask } from "./TextMask";
import { tr, useLanguage } from "@/components/providers/LanguageProvider";

interface SectionHeaderProps {
  index: string;
  eyebrow: string;
  title: string;
  meta?: string;
}

export function SectionHeader({
  index,
  eyebrow,
  title,
  meta,
}: SectionHeaderProps) {
  const { language } = useLanguage();
  return (
    <div className="mb-12 border-b border-[var(--line)] pb-8 sm:mb-16">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 font-mono text-xs uppercase tracking-[0.18em] text-[var(--ink-muted)]">
        <div className="flex items-center gap-3">
          <span className="border border-[var(--line-strong)] px-2 py-0.5 text-[#F2F0EC]">
            {index}
          </span>
          <span>{tr(eyebrow, language)}</span>
        </div>
        {meta && <span className="text-[var(--ink-soft)]">{tr(meta, language)}</span>}
      </div>

      <h2 className="font-display text-[clamp(2.5rem,6.5vw,5.75rem)] font-bold uppercase leading-[0.94] tracking-[-0.035em] text-[#F2F0EC]">
        <TextMask>{tr(title, language)}</TextMask>
      </h2>
    </div>
  );
}
