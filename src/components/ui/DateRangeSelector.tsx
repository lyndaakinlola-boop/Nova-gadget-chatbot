import React, { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import type { DateRange, DateRangePreset } from '../../types';
import { BUSINESS_CURRENT_DATE, formatDate, getDateRangeFromPreset } from '../../utils/formatters';

interface DateRangeSelectorProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
}

const PRESETS: Array<{ key: DateRangePreset; label: string }> = [
  { key: 'today', label: 'Today' },
  { key: 'last_7_days', label: 'Last 7 Days' },
  { key: 'last_30_days', label: 'Last 30 Days' },
  { key: 'this_month', label: 'This Month' },
  { key: 'last_month', label: 'Last Month' },
  { key: 'all_time', label: 'All Time (3 Months)' },
  { key: 'custom', label: 'Custom' },
];

export const DateRangeSelector: React.FC<DateRangeSelectorProps> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const [customStart, setCustomStart] = useState(value.startDate);
  const [customEnd, setCustomEnd] = useState(value.endDate);

  const activeLabel =
    value.preset === 'custom'
      ? `${formatDate(value.startDate)} – ${formatDate(value.endDate)}`
      : PRESETS.find((p) => p.key === value.preset)?.label ?? 'Last 30 Days';

  const handleSelectPreset = (preset: DateRangePreset) => {
    if (preset === 'custom') {
      setCustomStart(value.startDate);
      setCustomEnd(value.endDate);
      onChange({ preset: 'custom', startDate: value.startDate, endDate: value.endDate });
      return;
    }
    onChange(getDateRangeFromPreset(preset, BUSINESS_CURRENT_DATE));
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-lg border border-[#E7DED1] bg-white px-3 py-2 text-sm font-medium text-[#302820] shadow-xs hover:bg-[#F3EDE2]/60"
      >
        <Calendar className="h-4 w-4 text-[#A98245]" />
        <span>{activeLabel}</span>
        <ChevronDown className="h-4 w-4 text-[#8A7B6B]" />
      </button>

      {open && (
        <div className="absolute right-0 z-40 mt-2 w-72 rounded-xl border border-[#E7DED1] bg-white p-3 shadow-xl">
          <div className="flex flex-col gap-1">
            {PRESETS.map((p) => (
              <button
                key={p.key}
                type="button"
                onClick={() => handleSelectPreset(p.key)}
                className={`rounded-lg px-3 py-1.5 text-left text-sm transition ${
                  value.preset === p.key
                    ? 'bg-[#C6A46A]/15 font-semibold text-[#A98245]'
                    : 'text-[#302820] hover:bg-[#FAF7F0]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          {value.preset === 'custom' && (
            <div className="mt-3 space-y-2 border-t border-[#E7DED1] pt-3">
              <div>
                <label className="block text-xs font-medium text-[#8A7B6B]">Start Date</label>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7DED1] px-2.5 py-1.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#8A7B6B]">End Date</label>
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E7DED1] px-2.5 py-1.5 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="rounded-lg border border-[#E7DED1] px-3 py-1.5 text-xs font-medium text-[#8A7B6B] hover:bg-[#F3EDE2]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange({
                      preset: 'custom',
                      startDate: customStart <= customEnd ? customStart : customEnd,
                      endDate: customEnd >= customStart ? customEnd : customStart,
                    });
                    setOpen(false);
                  }}
                  className="rounded-lg bg-[#C6A46A] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#A98245]"
                >
                  Apply
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
