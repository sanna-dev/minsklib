import React, { useMemo, useState } from 'react';
import { Bus, Clock, MapPin, Phone, Search, Train } from 'lucide-react';
import type { Branch, Language, PageId, TranslationMap } from '../types/library';
import {
  filterBranches,
  formatBranchAddressAfterCity,
  formatBranchPhones,
  getText,
  t,
} from '../utils/filters';
import { BranchHoursList } from './BranchHoursList';
import { Breadcrumbs } from './Breadcrumbs';

interface BranchesPageProps {
  lang: Language;
  dict: TranslationMap;
  branches: Branch[];
  onNavigate: (page: PageId) => void;
  onShowBranchOnMap: (branch: Branch) => void;
}

export const BranchesPage: React.FC<BranchesPageProps> = ({
  lang,
  dict,
  branches,
  onNavigate,
  onShowBranchOnMap,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(
    () => filterBranches(branches, { query, district: 'all' }, lang),
    [branches, query, lang]
  );

  const formatTransitLine = (branch: Branch) => {
    const parts: string[] = [];
    const hasVal = (v: string) => {
      const tVal = v.trim().toLowerCase();
      return tVal !== '' && tVal !== '–' && tVal !== '-' && tVal !== 'нет' && tVal !== 'няма';
    };
    if (hasVal(branch.bus)) {
      parts.push(`${lang === 'be' ? 'Аўт.' : 'Авт.'} ${branch.bus}`);
    }
    if (hasVal(branch.trolleybus)) {
      parts.push(`${lang === 'be' ? 'Трал.' : 'Трол.'} ${branch.trolleybus}`);
    }
    if (hasVal(branch.tram)) {
      parts.push(`${lang === 'be' ? 'Трамвай' : 'Трамвай'} ${branch.tram}`);
    }
    const line = parts.join(', ');
    const stop = getText(branch.stopName, lang);
    return stop ? `${line} (${stop})` : line;
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 py-7 sm:py-9 space-y-6">
      <header className="space-y-2">
        <Breadcrumbs
          lang={lang}
          dict={dict}
          onNavigate={onNavigate}
          items={[
            { label: t(dict, 'navLibraries', lang), page: 'central' },
            { label: t(dict, 'navBranches', lang) },
          ]}
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          {t(dict, 'navBranches', lang)}
        </h1>
      </header>

      {/* Full-width search bar */}
      <div className="w-full">
        <label htmlFor="branch-search-input" className="sr-only">
          {lang === 'be' ? 'Пошук філіяла' : 'Поиск филиала'}
        </label>
        <div className="relative">
          <Search
            className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            id="branch-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t(dict, 'searchBranchesPlaceholder', lang)}
            className="w-full rounded-md border border-border-warm bg-surface pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/75 focus:border-ochre"
          />
        </div>
      </div>

      {/* Results */}
      {filtered.length === 0 ? (
        <div className="py-10 text-center text-sm text-muted">
          {lang === 'be'
            ? 'Па вашым запыце бібліятэкі не знойдзены. Паспрабуйце змяніць запыт.'
            : 'По вашему запросу библиотеки не найдены. Попробуйте изменить поисковый запрос.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filtered.map((branch) => (
            <article
              key={branch.id}
              className="rounded-lg border border-border-warm bg-surface p-6 flex flex-col justify-between gap-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="space-y-4">
                <div className="space-y-2">
                  <h2 className="font-display text-xl font-bold text-ink leading-snug">
                    {getText(branch.name, lang)}
                  </h2>
                  <p className="flex items-start gap-2.5 text-sm text-ink">
                    <MapPin className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      {formatBranchAddressAfterCity(
                        getText(branch.address, lang),
                        getText(branch.district, lang)
                      )}
                    </span>
                  </p>
                </div>

                <div className="space-y-2.5 text-sm text-ink">
                  <div className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <BranchHoursList hours={getText(branch.hours, lang)} />
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="tabular-nums space-y-0.5">
                      {formatBranchPhones(branch.phone, lang).map((phoneLine, idx) => (
                        <div key={idx}>{phoneLine}</div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 text-sm text-ink">
                  <p className="flex items-start gap-2.5">
                    <Train className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{getText(branch.metro, lang)}</span>
                  </p>
                  <p className="flex items-start gap-2.5">
                    <Bus className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{formatTransitLine(branch)}</span>
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => onShowBranchOnMap(branch)}
                  className="h-10 px-4 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {t(dict, 'btnShowOnMap', lang)}
                </button>
                <a
                  href={`https://yandex.by/maps/?pt=${branch.lng},${branch.lat}&z=16&l=map&text=${encodeURIComponent(getText(branch.address, 'ru'))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-4 rounded-md border border-border-warm bg-surface text-sm font-semibold text-ink hover:border-ochre hover:text-ochre inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {t(dict, 'btnOpenYandexMaps', lang)}
                </a>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
