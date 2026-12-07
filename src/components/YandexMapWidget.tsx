import React, { useState } from 'react';
import { Bus, Clock, MapPin, Phone, Train } from 'lucide-react';
import type { Branch, Language } from '../types/library';
import {
  formatBranchAddressAfterCity,
  formatBranchPhones,
  getText,
} from '../utils/filters';
import { BranchHoursList } from './BranchHoursList';

interface YandexMapWidgetProps {
  branches: Branch[];
  lang: Language;
  initialBranchId?: string;
  compact?: boolean;
  onSelectBranch?: (branch: Branch) => void;
}

export const YandexMapWidget: React.FC<YandexMapWidgetProps> = ({
  branches,
  lang,
  initialBranchId = 'central',
  compact = false,
  onSelectBranch,
}) => {
  const [selectedId, setSelectedId] = useState<string>(initialBranchId);

  const centralBranch = branches.find((b) => b.isCentral) ?? branches[0];
  const selectedBranch =
    branches.find((b) => b.id === selectedId) ?? centralBranch ?? null;

  const yandexWidgetSrc = selectedBranch
    ? `https://yandex.ru/map-widget/v1/?ll=${selectedBranch.lng}%2C${selectedBranch.lat}&z=16&pt=${selectedBranch.lng}%2C${selectedBranch.lat},pm2gnm`
    : 'https://yandex.ru/map-widget/v1/?ll=27.5819%2C53.9182&z=16&pt=27.5819%2C53.9182,pm2gnm';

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
    if (!line) return stop;
    return stop ? `${line} (${stop})` : line;
  };

  return (
    <div className="rounded-lg border border-border-warm bg-surface overflow-hidden">
      <div className={`grid grid-cols-1 ${compact ? '' : 'lg:grid-cols-12'}`}>
        {/* Real Yandex Maps Widget */}
        <div
          className={`relative ${
            compact ? 'h-[320px]' : 'lg:col-span-7 h-[390px] sm:h-[450px]'
          } bg-paper overflow-hidden`}
        >
          <iframe
            title={
              selectedBranch
                ? getText(selectedBranch.name, lang)
                : lang === 'be'
                ? 'Яндэкс.Карта бібліятэк Мінска'
                : 'Яндекс.Карта библиотек Минска'
            }
            src={yandexWidgetSrc}
            className="w-full h-full border-0"
            loading="lazy"
            allowFullScreen
          />
        </div>

        {/* Branch Selector & Uniform Details Matching CentralLibraryPage Symbols (No Headings) */}
        {!compact && (
          <div className="lg:col-span-5 p-5 sm:p-6 bg-surface border-t lg:border-t-0 lg:border-l border-border-warm flex flex-col justify-between gap-4">
            {selectedBranch && (
              <div className="space-y-3">
                <h3 className="font-display text-lg font-bold text-ink leading-snug">
                  {getText(selectedBranch.name, lang)}
                </h3>
                <div className="space-y-2.5 font-sans text-sm text-ink pt-1">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <span>
                      {formatBranchAddressAfterCity(
                        getText(selectedBranch.address, lang),
                        getText(selectedBranch.district, lang)
                      )}
                    </span>
                  </p>
                  <div className="flex items-start gap-2.5">
                    <Clock className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <BranchHoursList hours={getText(selectedBranch.hours, lang)} />
                  </div>
                  <div className="flex items-start gap-2.5">
                    <Phone className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="tabular-nums space-y-0.5">
                      {formatBranchPhones(selectedBranch.phone, lang).map((phoneLine, idx) => (
                        <div key={idx}>{phoneLine}</div>
                      ))}
                    </div>
                  </div>
                  <p className="flex items-start gap-2.5">
                    <Train className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{getText(selectedBranch.metro, lang)}</span>
                  </p>
                  <p className="flex items-start gap-2.5">
                    <Bus className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{formatTransitLine(selectedBranch)}</span>
                  </p>
                </div>
              </div>
            )}

            <div className="pt-1">
              <label
                htmlFor="map-branch-select"
                className="block text-xs font-normal text-muted mb-1.5"
              >
                {lang === 'be' ? 'Выбраць бібліятэку:' : 'Выбрать библиотеку:'}
              </label>
              <select
                id="map-branch-select"
                value={selectedBranch?.id ?? selectedId}
                onChange={(e) => {
                  const val = e.target.value;
                  setSelectedId(val);
                  const found = branches.find((b) => b.id === val);
                  if (found) onSelectBranch?.(found);
                }}
                className="w-full h-10 rounded-md border border-border-warm bg-paper px-3 text-sm text-ink focus:border-ochre"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {getText(b.name, lang)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
