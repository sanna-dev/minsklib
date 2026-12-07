import React, { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Language } from '../types/library';
import type { EventDateOption } from '../utils/filters';

interface MultiDatePickerProps {
  lang: Language;
  dateOptions: EventDateOption[];
  selectedDates: string[];
  onChange: (dates: string[]) => void;
}

const MONTH_NAMES: Record<Language, string[]> = {
  ru: [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь',
  ],
  be: [
    'Студзень',
    'Люты',
    'Сакавік',
    'Красавік',
    'Май',
    'Чэрвень',
    'Ліпень',
    'Жнівень',
    'Верасень',
    'Кастрычнік',
    'Лістапад',
    'Снежань',
  ],
};

const WEEKDAY_HEADERS: Record<Language, string[]> = {
  ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
  be: ['Пн', 'Аў', 'Ср', 'Чц', 'Пт', 'Сб', 'Нд'],
};

function toIsoDate(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export const MultiDatePicker: React.FC<MultiDatePickerProps> = ({
  lang,
  dateOptions,
  selectedDates,
  onChange,
}) => {
  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(11); // 0-indexed: 11 = December 2026
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  const eventDateSet = useMemo(() => {
    const set = new Set<string>();
    dateOptions.forEach((d) => set.add(d.isoDate));
    return set;
  }, [dateOptions]);

  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;

    const cells: { day: number | null; isoDate: string | null }[] = [];
    for (let i = 0; i < startOffset; i += 1) {
      cells.push({ day: null, isoDate: null });
    }
    for (let day = 1; day <= daysInMonth; day += 1) {
      cells.push({ day, isoDate: toIsoDate(viewYear, viewMonth, day) });
    }
    while (cells.length % 7 !== 0) {
      cells.push({ day: null, isoDate: null });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const toggleDate = (isoDate: string) => {
    if (selectedDates.includes(isoDate)) {
      onChange(selectedDates.filter((d) => d !== isoDate));
    } else {
      onChange([...selectedDates, isoDate].sort((a, b) => a.localeCompare(b)));
    }
  };

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      {/* Multi-date dropdown trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`h-9 inline-flex items-center gap-2 px-3.5 rounded-md text-sm font-normal whitespace-nowrap transition-colors border ${
          selectedDates.length > 0
            ? 'bg-library text-white border-library'
            : 'bg-surface text-ink border-border-warm hover:border-library'
        }`}
      >
        <CalendarDays className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          {selectedDates.length === 0
            ? lang === 'be'
              ? 'Выбраць даты'
              : 'Выбрать даты'
            : lang === 'be'
            ? `Абрана дат: ${selectedDates.length}`
            : `Выбрано дат: ${selectedDates.length}`}
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        />
      </button>

      {/* Dropdown monthly calendar (7 columns x 4-6 rows, day numbers only) */}
      {open && (
        <div
          role="dialog"
          aria-label={lang === 'be' ? 'Каляндар мерапрыемстваў' : 'Календарь мероприятий'}
          className="animate-dropdown absolute left-0 top-full mt-2 w-[296px] sm:w-[312px] rounded-lg border border-border-warm bg-surface p-4 shadow-xl z-40 space-y-3"
        >
          {/* Month navigation */}
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-border-warm">
            <button
              type="button"
              onClick={handlePrevMonth}
              aria-label={lang === 'be' ? 'Папярэдні месяц' : 'Предыдущий месяц'}
              className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-border-warm bg-paper text-ink hover:border-ochre hover:text-ochre transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <span className="font-display text-sm font-bold text-ink">
              {MONTH_NAMES[lang][viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={handleNextMonth}
              aria-label={lang === 'be' ? 'Наступны месяц' : 'Следующий месяц'}
              className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-border-warm bg-paper text-ink hover:border-ochre hover:text-ochre transition-colors"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* 7 Weekday column headers */}
          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAY_HEADERS[lang].map((wd) => (
              <div
                key={wd}
                className="text-[11px] font-semibold text-muted py-1 select-none"
              >
                {wd}
              </div>
            ))}
          </div>

          {/* 7 columns x 4-6 rows day numbers */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.isoDate) {
                return <div key={`empty-${idx}`} className="h-9" aria-hidden="true" />;
              }
              const isSelected = selectedDates.includes(cell.isoDate);
              const hasEvents = eventDateSet.has(cell.isoDate);
              return (
                <button
                  key={cell.isoDate}
                  type="button"
                  onClick={() => toggleDate(cell.isoDate!)}
                  aria-pressed={isSelected}
                  className={`relative h-9 rounded-md text-xs font-medium tabular-nums flex flex-col items-center justify-center transition-colors ${
                    isSelected
                      ? 'bg-library text-white font-bold'
                      : hasEvents
                      ? 'bg-paper text-ink font-semibold hover:bg-sand'
                      : 'text-muted hover:bg-paper hover:text-ink'
                  }`}
                >
                  <span>{cell.day}</span>
                  {hasEvents && (
                    <span
                      aria-hidden="true"
                      className={`h-1 w-1 rounded-full mt-0.5 ${
                        isSelected ? 'bg-white' : 'bg-ochre'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Footer inside dropdown */}
          <div className="pt-2 border-t border-border-warm flex items-center justify-between gap-2">
            {selectedDates.length > 0 ? (
              <button
                type="button"
                onClick={() => onChange([])}
                className="text-xs font-medium text-muted hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
              >
                {lang === 'be' ? 'Скінуць' : 'Сбросить'}
              </button>
            ) : (
              <span className="text-[11px] text-muted">
                {lang === 'be' ? 'Абярыце адну ці больш дат' : 'Выберите одну или более дат'}
              </span>
            )}
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="h-8 px-3 rounded-md bg-library text-white text-xs font-semibold hover:bg-library-hover transition-colors"
            >
              {lang === 'be' ? 'Гатова' : 'Готово'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
