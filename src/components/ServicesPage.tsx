import React, { useMemo, useState } from 'react';
import { ExternalLink, Search } from 'lucide-react';
import type { Language, PageId, ServiceItem, TranslationMap } from '../types/library';
import { getText, t } from '../utils/filters';
import { Breadcrumbs } from './Breadcrumbs';

interface ServicesPageProps {
  lang: Language;
  dict: TranslationMap;
  services: ServiceItem[];
  onNavigate: (page: PageId) => void;
}

const PAID_PRIKAZ_PDF = '/assets/aistudio/prikaz-o-platnyh-uslugah_5e41f735.pdf';
const RULES_PDF = '/assets/aistudio/bel.var.karystanne-bibl_7a321187.pdf';

function splitUnitAndDescription(raw: string): { unit: string; extra: string } {
  const cleaned = raw.trim();
  const match = /^(Единица измерения|Адзінка вымярэння)\s*:\s*([^.]+?)\.?$/i.exec(cleaned);
  if (match) {
    return { unit: match[2].trim(), extra: '' };
  }
  const prefixMatch = /^(Единица измерения|Адзінка вымярэння)\s*:\s*(.+)$/i.exec(cleaned);
  if (prefixMatch) {
    const rest = prefixMatch[2].replace(/\.$/, '').trim();
    return { unit: rest, extra: '' };
  }
  return { unit: '', extra: cleaned };
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  lang,
  dict,
  services,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'free' | 'paid'>('free');
  const [paidQuery, setPaidQuery] = useState('');
  const [paidCategory, setPaidCategory] = useState<string>('all');

  const freeServices = useMemo(
    () => services.filter((s) => s.type === 'free'),
    [services]
  );

  const paidServices = useMemo(
    () => services.filter((s) => s.type === 'paid'),
    [services]
  );

  const paidCategories = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    paidServices.forEach((srv) => {
      const cat = getText(srv.category, lang);
      if (cat && !seen.has(cat)) {
        seen.add(cat);
        list.push(cat);
      }
    });
    return list;
  }, [paidServices, lang]);

  const filteredPaidServices = useMemo(() => {
    const q = paidQuery.trim().toLowerCase();
    return paidServices.filter((srv) => {
      const cat = getText(srv.category, lang);
      const matchesCat = paidCategory === 'all' || cat === paidCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      const title = getText(srv.title, lang).toLowerCase();
      const desc = getText(srv.description, lang).toLowerCase();
      return title.includes(q) || desc.includes(q) || cat.toLowerCase().includes(q);
    });
  }, [paidServices, paidQuery, paidCategory, lang]);

  const groupedPaidServices = useMemo(() => {
    const map = new Map<string, ServiceItem[]>();
    filteredPaidServices.forEach((srv) => {
      const key =
        getText(srv.category, lang) ||
        (lang === 'be' ? 'Агульныя паслугі' : 'Общие услуги');
      const group = map.get(key) ?? [];
      group.push(srv);
      map.set(key, group);
    });
    return Array.from(map.entries());
  }, [filteredPaidServices, lang]);

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 py-7 sm:py-9 space-y-7">
      <header className="space-y-2">
        <Breadcrumbs
          lang={lang}
          dict={dict}
          onNavigate={onNavigate}
          items={[{ label: t(dict, 'navServices', lang) }]}
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          {t(dict, 'navServices', lang)}
        </h1>
      </header>

      {/* Plain-weight underlined tabs with ochre underline */}
      <div
        role="tablist"
        aria-label={t(dict, 'navServices', lang)}
        className="flex flex-wrap items-center gap-7"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'free'}
          onClick={() => setActiveTab('free')}
          className={`pb-1 text-base transition-colors whitespace-nowrap ${
            activeTab === 'free'
              ? 'text-ink font-medium underline underline-offset-8 decoration-ochre decoration-[1.5px]'
              : 'text-muted hover:text-ochre font-normal'
          }`}
        >
          {t(dict, 'servicesFreeTab', lang)}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'paid'}
          onClick={() => setActiveTab('paid')}
          className={`pb-1 text-base transition-colors whitespace-nowrap ${
            activeTab === 'paid'
              ? 'text-ink font-medium underline underline-offset-8 decoration-ochre decoration-[1.5px]'
              : 'text-muted hover:text-ochre font-normal'
          }`}
        >
          {t(dict, 'servicesPaidTab', lang)}
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'free' ? (
        <section aria-label={t(dict, 'servicesFreeTab', lang)} className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-ink">
                {lang === 'be'
                  ? 'Базавае бібліятэчна-інфармацыйнае абслугоўванне бясплатна'
                  : 'Базовое библиотечно-информационное обслуживание бесплатно'}
              </h2>
              <p className="text-sm text-muted leading-relaxed">
                {lang === 'be'
                  ? 'Прадастаўляецца ўсім зарэгістраваным чытачам у Цэнтральнай бібліятэцы імя Янкі Купалы і філіялах па адзіным чытацкім білеце.'
                  : 'Предоставляется всем зарегистрированным читателям в Центральной библиотеке им. Янки Купалы и филиалах по единому читательскому билету.'}
              </p>
            </div>
            <span className="text-sm font-semibold text-library whitespace-nowrap shrink-0">
              {lang === 'be' ? 'Бясплатна, па білеце' : 'Бесплатно, по билету'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {freeServices.map((srv) => (
              <article
                key={srv.id}
                className="rounded-lg border border-border-warm bg-paper p-4 sm:p-5 flex flex-col gap-2"
              >
                <h3 className="font-display text-base font-bold text-ink leading-snug">
                  {getText(srv.title, lang)}
                </h3>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">
                  {getText(srv.description, lang)}
                </p>
              </article>
            ))}
          </div>
        </section>
      ) : (
        <section aria-label={t(dict, 'servicesPaidTab', lang)} className="space-y-6">
          {/* Full-width Search & Unified Filter Row for Paid Services */}
          <div className="space-y-3">
            <div className="relative w-full">
              <label htmlFor="paid-services-search" className="sr-only">
                {lang === 'be' ? 'Пошук платнай паслугі' : 'Поиск платной услуги'}
              </label>
              <Search
                className="h-4 w-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <input
                id="paid-services-search"
                type="text"
                value={paidQuery}
                onChange={(e) => setPaidQuery(e.target.value)}
                placeholder={
                  lang === 'be'
                    ? 'Пошук па назве паслугі...'
                    : 'Поиск по названию услуги...'
                }
                className="w-full rounded-md border border-border-warm bg-surface pl-10 pr-4 py-2.5 text-sm text-ink placeholder:text-muted/75 focus:border-ochre"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <label htmlFor="paid-services-category" className="sr-only">
                {lang === 'be' ? 'Раздзел паслуг' : 'Раздел услуг'}
              </label>
              <select
                id="paid-services-category"
                value={paidCategory}
                onChange={(e) => setPaidCategory(e.target.value)}
                className="h-9 max-w-full sm:max-w-[340px] rounded-md border border-border-warm bg-surface px-3 text-sm font-normal text-ink focus:border-ochre"
              >
                <option value="all">
                  {lang === 'be' ? 'Усе раздзелы' : 'Все разделы'}
                </option>
                {paidCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => {
                  setPaidQuery('');
                  setPaidCategory('all');
                }}
                disabled={paidQuery === '' && paidCategory === 'all'}
                className="h-9 px-3 rounded-md border border-border-warm bg-surface text-sm font-normal text-ink hover:border-ochre hover:text-ochre disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap"
              >
                {lang === 'be' ? 'Скінуць' : 'Сбросить'}
              </button>

              <span className="sm:ml-auto text-xs text-muted tabular-nums">
                {lang === 'be'
                  ? `Паказана пазіцый: ${filteredPaidServices.length} з ${paidServices.length}`
                  : `Показано позиций: ${filteredPaidServices.length} из ${paidServices.length}`}
              </span>
            </div>
          </div>

          {groupedPaidServices.length === 0 ? (
            <div className="py-8 text-center text-sm text-muted">
              {lang === 'be'
                ? 'Па вашым запыце платныя паслугі не знойдзены.'
                : 'По вашему запросу платные услуги не найдены.'}
            </div>
          ) : (
            <div className="space-y-8">
              {groupedPaidServices.map(([categoryTitle, items]) => (
                <div key={categoryTitle} className="space-y-4">
                  <div className="flex items-baseline justify-between gap-4">
                    <h2 className="font-display text-lg sm:text-xl font-bold text-ink">
                      {categoryTitle}
                    </h2>
                    <span className="text-xs font-normal text-muted tabular-nums shrink-0">
                      {items.length}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {items.map((srv) => {
                      const desc = getText(srv.description, lang);
                      const { unit, extra } = splitUnitAndDescription(desc);
                      const priceText = getText(srv.price, lang);
                      return (
                        <article
                          key={srv.id}
                          className="rounded-lg border border-border-warm bg-paper p-5 flex flex-col justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <h3 className="font-display text-base font-bold text-ink leading-snug">
                              {getText(srv.title, lang)}
                            </h3>
                            {extra && (
                              <p className="text-xs sm:text-sm text-muted leading-relaxed">
                                {extra}
                              </p>
                            )}
                          </div>

                          <div className="flex items-baseline justify-between gap-4 pt-1">
                            <span className="text-xs text-muted leading-snug min-w-0">
                              {unit || (lang === 'be' ? '1 паслуга' : '1 услуга')}
                            </span>
                            {priceText && (
                              <span className="text-sm font-semibold text-library tabular-nums whitespace-nowrap shrink-0">
                                {priceText}
                              </span>
                            )}
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Official Order Note at bottom */}
          <div className="pt-2 space-y-2.5">
            <div className="space-y-1">
              <div className="text-xs text-muted">
                {lang === 'be'
                  ? 'Загад ад 27.04.2026 № 2-1/27, уведзены з 1 мая 2026 года'
                  : 'Приказ от 27.04.2026 № 2-1/27, действуют с 1 мая 2026 года'}
              </div>
              <p className="text-xs sm:text-sm text-muted leading-relaxed">
                {lang === 'be'
                  ? 'Прэйскурант платных паслуг ДУ «ЦСДПБ г. Мінска» разлічаны ў адпаведнасці з Указам Прэзідэнта Рэспублікі Беларусь ад 25.02.2011 № 72.'
                  : 'Прейскурант платных услуг ГУ «ЦСГПБ г. Минска» рассчитан согласно Указу Президента Республики Беларусь от 25.02.2011 № 72.'}
              </p>
            </div>
            <div>
              <a
                href={PAID_PRIKAZ_PDF}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-normal text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
              >
                <span>{lang === 'be' ? 'Азнаёміцца з загадам' : 'Ознакомиться с приказом'}</span>
                <ExternalLink className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Open Registration & Reader Rules Info Block */}
      <section className="pt-2 space-y-5">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
          {t(dict, 'servicesRulesTitle', lang)}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div className="space-y-2">
            <h3 className="font-display text-base font-bold text-ink">
              {lang === 'be' ? 'Рэгістрацыя і дакументы' : 'Регистрация и документы'}
            </h3>
            <p className="text-muted leading-relaxed">
              {lang === 'be'
                ? 'Запіс ажыццяўляецца па пашпарце, ID-карце або відзе на жыхарства. Дзеці да 16 гадоў запісваюцца па пашпарце аднаго з бацькоў або законных прадстаўнікоў.'
                : 'Запись осуществляется по паспорту, ID-карте или виду на жительство. Дети до 16 лет записываются по паспорту одного из родителей или законных представителей.'}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-base font-bold text-ink">
              {lang === 'be' ? 'Тэрміны выдачы і працягнення' : 'Сроки выдачи и продления'}
            </h3>
            <p className="text-muted leading-relaxed">
              {lang === 'be'
                ? 'На абанемент выдаецца да 5 кніг і да 7 часопісаў на тэрмін да 30 дзён (выданні павышанага попыту – да 15 дзён). Тэрмін можна працягнуць двойчы па тэлефоне або на сайце.'
                : 'На абонемент выдаётся до 5 книг и до 7 журналов на срок до 30 дней (издания повышенного спроса – до 15 дней). Срок можно продлить дважды по телефону или на сайте.'}
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-base font-bold text-ink">
              {lang === 'be' ? 'Перарэгістрацыя і адзіны білет' : 'Перерегистрация и единый билет'}
            </h3>
            <p className="text-muted leading-relaxed">
              {lang === 'be'
                ? 'Абслугоўванне вядзецца па электронным фармуляры з штогадовай перарэгістрацыяй. Санітарны дзень ва ўсіх бібліятэках сеткі – 3-ці чацвер месяца.'
                : 'Обслуживание ведётся по электронному формуляру с ежегодной перерегистрацией. Санитарный день во всех библиотеках сети – 3-й четверг месяца.'}
            </p>
          </div>
        </div>

        <div className="pt-1 space-y-2">
          <p className="text-xs sm:text-sm text-muted">
            {lang === 'be'
              ? 'Вытрымка з Правіл карыстання бібліятэкамі ДУ «ЦСДПБ г. Мінска» ад 01.09.2025 № 1-6/2'
              : 'Выдержка из Правил пользования библиотеками ГУ «ЦСГПБ г. Минска» от 01.09.2025 № 1-6/2'}
          </p>
          <div>
            <a
              href={RULES_PDF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-normal text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
            >
              <span>
                {lang === 'be'
                  ? 'Азнаёміцца з поўным тэкстам правіл'
                  : 'Ознакомиться с полным текстом правил'}
              </span>
              <ExternalLink className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
