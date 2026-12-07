import React, { useMemo, useState } from 'react';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import type {
  AgeRating,
  Branch,
  Language,
  LibraryEvent,
  PageId,
  TranslationMap,
} from '../types/library';
import { filterEvents, getText, getUniqueEventDates, t } from '../utils/filters';
import { Breadcrumbs } from './Breadcrumbs';
import { MultiDatePicker } from './MultiDatePicker';
import { SafeImage } from './SafeImage';

interface EventsPageProps {
  lang: Language;
  dict: TranslationMap;
  events: LibraryEvent[];
  branches: Branch[];
  registeredEventIds: string[];
  onNavigate: (page: PageId) => void;
  onOpenEvent: (event: LibraryEvent) => void;
}

const AGES: AgeRating[] = ['0+', '6+', '12+', '16+', '18+'];

export const EventsPage: React.FC<EventsPageProps> = ({
  lang,
  dict,
  events,
  branches,
  registeredEventIds,
  onNavigate,
  onOpenEvent,
}) => {
  const [selectedDates, setSelectedDates] = useState<string[]>([]);
  const [branchId, setBranchId] = useState<string>('all');
  const [age, setAge] = useState<AgeRating | 'all'>('all');

  const dateOptions = useMemo(
    () => getUniqueEventDates(events, lang),
    [events, lang]
  );

  const filtered = useMemo(
    () =>
      filterEvents(events, {
        weekday: 'all',
        isoDates: selectedDates,
        branchId,
        age,
      }),
    [events, selectedDates, branchId, age]
  );

  const getBranchName = (id: string) => {
    const found = branches.find((b) => b.id === id);
    return found ? getText(found.name, lang) : '';
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 py-7 sm:py-9 space-y-6">
      <header className="space-y-2">
        <Breadcrumbs
          lang={lang}
          dict={dict}
          onNavigate={onNavigate}
          items={[
            { label: t(dict, 'navEventsGroup', lang), page: 'news' },
            { label: t(dict, 'navAfisha', lang) },
          ]}
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          {t(dict, 'navAfisha', lang)}
        </h1>
      </header>

      {/* Unified Borderless Filter Bar: Multi-date, Branch, Age & Reset */}
      <div className="flex flex-wrap items-center gap-2.5">
        <MultiDatePicker
          lang={lang}
          dateOptions={dateOptions}
          selectedDates={selectedDates}
          onChange={setSelectedDates}
        />

        <select
          id="events-branch-select"
          aria-label={lang === 'be' ? 'Бібліятэка-філіял' : 'Библиотека-филиал'}
          value={branchId}
          onChange={(e) => setBranchId(e.target.value)}
          className="h-9 w-full sm:w-auto max-w-full min-w-0 rounded-md border border-border-warm bg-surface px-3 text-sm font-normal text-ink focus:border-ochre"
        >
          <option value="all">{t(dict, 'allBranches', lang)}</option>
          {branches.map((b) => (
            <option key={b.id} value={b.id}>
              {getText(b.name, lang)}
            </option>
          ))}
        </select>

        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label={lang === 'be' ? 'Узроставы рэйтынг' : 'Возрастной рейтинг'}
        >
          {AGES.map((rating) => {
            const active = age === rating;
            return (
              <button
                key={rating}
                type="button"
                onClick={() => setAge(active ? 'all' : rating)}
                aria-pressed={active}
                className={`h-9 px-3 rounded-md text-sm font-normal border transition-colors tabular-nums whitespace-nowrap ${
                  active
                    ? 'bg-library text-white border-library font-medium'
                    : 'bg-surface text-ink border-border-warm hover:border-library hover:text-library'
                }`}
              >
                {rating}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => {
            setSelectedDates([]);
            setBranchId('all');
            setAge('all');
          }}
          disabled={selectedDates.length === 0 && branchId === 'all' && age === 'all'}
          className="h-9 px-3 rounded-md border border-border-warm bg-surface text-sm font-normal text-ink hover:border-ochre hover:text-ochre disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap"
        >
          {lang === 'be' ? 'Скінуць' : 'Сбросить'}
        </button>
      </div>

      {/* Events grid */}
      {filtered.length === 0 ? (
        <div className="py-10 text-center text-sm text-muted">
          {lang === 'be'
            ? 'Па выбраных фільтрах мерапрыемствы не знойдзены.'
            : 'По выбранным фильтрам мероприятий не найдено.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((ev) => {
            const isRegistered = registeredEventIds.includes(ev.id);
            return (
              <article
                key={ev.id}
                onClick={() => onOpenEvent(ev)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onOpenEvent(ev);
                  }
                }}
                tabIndex={0}
                role="button"
                className="group rounded-lg border border-border-warm bg-surface overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-ochre"
              >
                <div className="relative aspect-[4/5] w-full bg-sand overflow-hidden">
                  <SafeImage
                    src={ev.image}
                    alt={getText(ev.title, lang)}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2.5">
                      <h2 className="font-display text-lg font-bold text-ink leading-snug">
                        {getText(ev.title, lang)}
                      </h2>
                      <span className="text-xs font-bold text-library tabular-nums shrink-0 mt-1">
                        {ev.age}
                      </span>
                    </div>
                    <div className="space-y-1.5 text-xs sm:text-sm">
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-ink">
                        <span className="inline-flex items-center gap-1.5 font-medium">
                          <CalendarDays className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                          <span>{getText(ev.dateLabel, lang)}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                          <Clock className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                          <span>{ev.time}</span>
                        </span>
                      </div>
                      <p className="flex items-start gap-1.5 text-xs text-muted">
                        <MapPin className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{getBranchName(ev.branchId)}</span>
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenEvent(ev);
                    }}
                    className={`w-full h-10 px-4 rounded-md text-sm font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap ${
                      isRegistered
                        ? 'border border-library bg-library/10 text-library hover:bg-library/15'
                        : 'bg-library text-white hover:bg-library-hover'
                    }`}
                  >
                    {isRegistered
                      ? lang === 'be'
                        ? 'Вы запісаны'
                        : 'Вы записаны'
                      : t(dict, 'btnEventRegisterShort', lang, 'Записаться')}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
