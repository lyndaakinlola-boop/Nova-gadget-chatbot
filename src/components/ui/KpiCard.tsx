import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: LucideIcon;
  tone?: 'gold' | 'green' | 'amber' | 'red' | 'espresso' | 'blue' | 'navy';
  onClick?: () => void;
}

const TONE_BG: Record<NonNullable<KpiCardProps['tone']>, string> = {
  gold: 'bg-[#C6A46A]/15 text-[#A98245]',
  blue: 'bg-[#C6A46A]/15 text-[#A98245]',
  green: 'bg-[#27845B]/10 text-[#27845B]',
  amber: 'bg-[#C58A32]/12 text-[#C58A32]',
  red: 'bg-[#C94C4C]/10 text-[#C94C4C]',
  espresso: 'bg-[#F3EDE2] text-[#302820]',
  navy: 'bg-[#F3EDE2] text-[#302820]',
};

export const KpiCard: React.FC<KpiCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'gold',
  onClick,
}) => {
  const Wrapper = onClick ? 'button' : 'div';
  return (
    <Wrapper
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full rounded-xl border border-[#E7DED1] bg-white p-5 text-left shadow-xs transition ${
        onClick ? 'cursor-pointer hover:border-[#C6A46A] hover:shadow-sm' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[#8A7B6B]">{title}</p>
          <p className="mt-2 truncate text-[24px] font-bold leading-tight text-[#302820] sm:text-[28px]">
            {value}
          </p>
        </div>
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${TONE_BG[tone]}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="mt-2.5 truncate text-xs text-[#8A7B6B]">{subtitle}</p>
    </Wrapper>
  );
};
