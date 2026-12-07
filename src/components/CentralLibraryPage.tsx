import React from 'react';
import {
  BookOpen,
  Bus,
  CheckCircle2,
  Clock,
  ExternalLink,
  Globe,
  Mail,
  MapPin,
  Phone,
  Train,
  UserCheck,
} from 'lucide-react';
import type { Branch, Language, PageId, TranslationMap } from '../types/library';
import {
  formatBranchAddressAfterCity,
  formatBranchPhones,
  getText,
  t,
} from '../utils/filters';
import { BranchHoursList } from './BranchHoursList';
import { Breadcrumbs } from './Breadcrumbs';
import { SafeImage } from './SafeImage';
import { YandexMapWidget } from './YandexMapWidget';

interface CentralLibraryPageProps {
  lang: Language;
  dict: TranslationMap;
  branches: Branch[];
  onNavigate: (page: PageId) => void;
}

const CENTRAL_HIGHLIGHTS = [
  {
    ru: 'одна из крупнейших библиотек города;',
    be: 'адна з найбуйнейшых бібліятэк горада;',
  },
  {
    ru: 'качественные информационные ресурсы;',
    be: 'якасныя інфармацыйныя рэсурсы;',
  },
  {
    ru: 'приобщение к истокам национальной культуры;',
    be: 'далучэнне да вытокаў нацыянальнай культуры;',
  },
  {
    ru: 'открытый доступ к знаниям, идеям, достижениям;',
    be: 'адкрыты доступ да ведаў, ідэй, дасягненняў;',
  },
  {
    ru: 'современные технологии;',
    be: 'сучасныя тэхналогіі;',
  },
  {
    ru: 'различные социальные и культурные мероприятия;',
    be: 'розныя сацыяльныя і культурныя мерапрыемствы;',
  },
  {
    ru: 'комфортные условия работы.',
    be: 'камфортныя ўмовы працы.',
  },
];

export const CentralLibraryPage: React.FC<CentralLibraryPageProps> = ({
  lang,
  dict,
  branches,
  onNavigate,
}) => {
  const central = branches.find((b) => b.isCentral) ?? branches[0];
  if (!central) return null;

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 py-7 sm:py-9 space-y-8">
      <header className="space-y-2">
        <Breadcrumbs
          lang={lang}
          dict={dict}
          onNavigate={onNavigate}
          items={[
            { label: t(dict, 'navLibraries', lang), page: 'branches' },
            { label: t(dict, 'navCentral', lang) },
          ]}
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          {t(dict, 'navCentral', lang)}
        </h1>
      </header>

      {/* Main Info Grid with balanced 6/6 columns and uniform hierarchy */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-6 space-y-5">
          <div className="rounded-lg overflow-hidden bg-sand border border-border-warm aspect-[4/3]">
            <SafeImage
              src="/assets/central-library.webp"
              alt={getText(central.name, lang)}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-3 text-sm">
            <h2 className="font-display text-lg font-bold text-ink">
              {lang === 'be' ? 'Праезд грамадскім транспартам' : 'Проезд общественным транспортом'}
            </h2>
            <div className="space-y-2 text-sm text-ink font-normal">
              <p className="flex items-start gap-2.5">
                <Train className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {lang === 'be'
                    ? 'Метро: ст. м. «Плошча Якуба Коласа»'
                    : 'Метро: ст. м. «Площадь Якуба Коласа»'}
                </span>
              </p>
              <div className="flex items-start gap-2.5">
                <Bus className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                <div className="space-y-0.5">
                  <div>
                    {lang === 'be'
                      ? 'Тралейбус: 12, 22, 37, 40, 46, 53'
                      : 'Троллейбус: 12, 22, 37, 40, 46, 53'}
                  </div>
                  <div>
                    {lang === 'be'
                      ? 'Аўтобус: 19, 25, 29, 59, 91 (прып. «вуліца Веры Харужай»)'
                      : 'Автобус: 19, 25, 29, 59, 91 (ост. «улица Веры Хоружей»)'}
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
              <a
                href={`mailto:${central.email}`}
                className="inline-flex items-center gap-1.5 font-normal text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
              >
                <Mail className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                <span>{central.email}</span>
              </a>
              <a
                href="https://publib.by/czentralnaya-biblioteka-im-yanki-kupaly/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-normal text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
              >
                <Globe className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                <span>publib.by</span>
                <ExternalLink className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
              </a>
              <a
                href="https://publib.by/wp-content/uploads/2023/03/novaya-istoriya-5.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 font-normal text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
              >
                <span>{lang === 'be' ? 'Гісторыя бібліятэкі' : 'История библиотеки'}</span>
                <ExternalLink className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-5">
          <h2 className="font-display text-xl font-bold text-ink">
            {lang === 'be' ? 'Асноўныя звесткі' : 'Основные сведения'}
          </h2>
          <dl className="space-y-5 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="h-4 w-4 text-ochre shrink-0 mt-1" aria-hidden="true" />
              <div className="space-y-0.5">
                <dt className="text-xs text-muted">
                  {lang === 'be' ? 'Адрас' : 'Адрес'}
                </dt>
                <dd className="text-sm font-normal text-ink">
                  {formatBranchAddressAfterCity(
                    getText(central.address, lang),
                    getText(central.district, lang)
                  )}
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <UserCheck className="h-4 w-4 text-ochre shrink-0 mt-1" aria-hidden="true" />
              <div className="space-y-1 flex-1">
                <dt className="text-xs text-muted">
                  {lang === 'be' ? 'Кіраўніцтва' : 'Руководство'}
                </dt>
                <dd className="text-sm font-normal text-ink space-y-1.5">
                  <div>
                    <span className="text-muted">
                      {lang === 'be' ? 'Дырэктар' : 'Директор'}:
                    </span>{' '}
                    {lang === 'be'
                      ? 'Чарняўская Алена Уладзіміраўна'
                      : 'Чернявская Елена Владимировна'}{' '}
                    <span className="text-muted tabular-nums">(+375 (17) 242-21-72)</span>
                  </div>
                  <div>
                    <span className="text-muted">
                      {lang === 'be' ? 'Намеснік дырэктара' : 'Заместитель директора'}:
                    </span>{' '}
                    {lang === 'be'
                      ? 'Забалоцец Вікторыя Мікалаеўна'
                      : 'Заболотец Виктория Николаевна'}{' '}
                    <span className="text-muted tabular-nums">(+375 (17) 242-35-81)</span>
                  </div>
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Clock className="h-4 w-4 text-ochre shrink-0 mt-1" aria-hidden="true" />
              <div className="space-y-1.5 flex-1">
                <dt className="text-xs text-muted">
                  {lang === 'be' ? 'Рэжым працы' : 'Режим работы'}
                </dt>
                <dd className="text-sm font-normal text-ink">
                  <BranchHoursList hours={getText(central.hours, lang)} />
                </dd>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-4 w-4 text-ochre shrink-0 mt-1" aria-hidden="true" />
              <div className="space-y-1 flex-1">
                <dt className="text-xs text-muted">
                  {lang === 'be' ? 'Кантактныя тэлефоны аддзелаў' : 'Контактные телефоны отделов'}
                </dt>
                <dd className="text-sm font-normal text-ink tabular-nums space-y-1">
                  {formatBranchPhones(central.phone, lang).map((phoneLine, idx) => (
                    <div key={idx}>{phoneLine}</div>
                  ))}
                </dd>
              </div>
            </div>
          </dl>
        </div>
      </div>

      {/* Open Two-Column Overview: "Сегодня это..." + "К услугам читателей" */}
      <div className="pt-2 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <section className="lg:col-span-6 space-y-5">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink leading-snug">
              {lang === 'be'
                ? 'Сёння Цэнтральная бібліятэка імя Янкі Купалы – гэта:'
                : 'Сегодня Центральная библиотека им. Янки Купалы – это:'}
            </h2>
            <ul className="space-y-2.5 text-sm font-normal text-ink">
              {CENTRAL_HIGHLIGHTS.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="h-4 w-4 text-ochre shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{getText(item, lang)}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-1">
            <p className="text-xs text-muted mb-1">
              {lang === 'be' ? 'Дэвіз бібліятэкі' : 'Девиз библиотеки'}
            </p>
            <p className="font-display text-lg font-bold text-library tracking-wide">
              «ТРАДЫЦЫЯ БЫЦЬ ПАТРЭБНАЙ!»
            </p>
          </div>
        </section>

        {central.departments && central.departments.length > 0 && (
          <section className="lg:col-span-6 space-y-4">
            <h2 className="font-display text-2xl font-bold text-ink">
              {lang === 'be' ? 'Да паслуг чытачоў' : 'К услугам читателей'}
            </h2>
            <ul className="space-y-3">
              {central.departments.map((dept, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3"
                >
                  <BookOpen
                    className="h-4 w-4 text-ochre shrink-0 mt-1"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-normal text-ink leading-relaxed">
                    {getText(dept, lang)}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Interactive Map Widget without extra heading above */}
      <section aria-label={lang === 'be' ? 'Карта праезду' : 'Карта проезда'}>
        <YandexMapWidget branches={branches} lang={lang} initialBranchId={central.id} />
      </section>
    </div>
  );
};
