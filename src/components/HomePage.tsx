import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Heart,
  MapPin,
} from 'lucide-react';
import type {
  AgeRating,
  Book,
  Branch,
  Language,
  LibraryEvent,
  NewsItem,
  PageId,
  TranslationMap,
} from '../types/library';
import {
  filterEvents,
  formatDateRu,
  getText,
  getUniqueEventDates,
  t,
} from '../utils/filters';
import { BookCoverArtwork } from './BookCoverArtwork';
import { MultiDatePicker } from './MultiDatePicker';
import { SafeImage } from './SafeImage';
import { YandexMapWidget } from './YandexMapWidget';

interface HomePageProps {
  lang: Language;
  dict: TranslationMap;
  branches: Branch[];
  events: LibraryEvent[];
  news: NewsItem[];
  books: Book[];
  favoriteBookIds: string[];
  reservedBookIds: string[];
  registeredEventIds: string[];
  onNavigate: (page: PageId) => void;
  onOpenEvent: (event: LibraryEvent) => void;
  onOpenNews: (item: NewsItem) => void;
  onOpenBook: (book: Book) => void;
  onToggleFavoriteBook: (bookId: string) => void;
}

const AGES: AgeRating[] = ['0+', '6+', '12+', '16+', '18+'];

function paginateItems<T>(items: T[], perPage = 3): T[][] {
  if (items.length === 0) return [];
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += perPage) {
    pages.push(items.slice(i, i + perPage));
  }
  return pages;
}

export const HomePage: React.FC<HomePageProps> = ({
  lang,
  dict,
  branches,
  events,
  news,
  books,
  favoriteBookIds,
  reservedBookIds,
  registeredEventIds,
  onNavigate,
  onOpenEvent,
  onOpenNews,
  onOpenBook,
  onToggleFavoriteBook,
}) => {
  const [heroIdx, setHeroIdx] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);

  const [selectedIsoDates, setSelectedIsoDates] = useState<string[]>([]);
  const [branchId, setBranchId] = useState<string>('all');
  const [age, setAge] = useState<AgeRating | 'all'>('all');
  const [afishaSlideIdx, setAfishaSlideIdx] = useState(0);
  const [afishaPaused, setAfishaPaused] = useState(false);

  const [newsSlideIdx, setNewsSlideIdx] = useState(0);
  const [newsPaused, setNewsPaused] = useState(false);

  const [booksSlideIdx, setBooksSlideIdx] = useState(0);
  const [booksPaused, setBooksPaused] = useState(false);

  const heroSlides: {
    id: string;
    image: string;
    title: { ru: string; be: string };
    subtitle: { ru: string; be: string };
    ctaPrimary: { ru: string; be: string };
    targetPage: PageId;
    ctaSecondary: { ru: string; be: string };
    secondaryTargetPage: PageId;
  }[] = [
    {
      id: 'slide-portal',
      image: '/assets/hero/hero-network.webp',
      title: {
        ru: 'Городская сеть знаний, чтения и культурных событий',
        be: 'Гарадская сетка ведаў, чытання і культурных падзей',
      },
      subtitle: {
        ru: '22 библиотеки-филиала во всех районах столицы и Центральная библиотека им. Янки Купалы на ул. Веры Хоружей, 16.',
        be: '22 бібліятэкі-філіялы ва ўсіх раёнах сталіцы і Цэнтральная бібліятэка імя Янкі Купалы на вул. Веры Харужай, 16.',
      },
      ctaPrimary: {
        ru: 'О Центральной библиотеке',
        be: 'Пра Цэнтральную бібліятэку',
      },
      targetPage: 'central',
      ctaSecondary: {
        ru: 'Филиалы на карте',
        be: 'Філіялы на карце',
      },
      secondaryTargetPage: 'branches',
    },
    {
      id: 'slide-books',
      image: '/assets/hero/hero-books.webp',
      title: {
        ru: 'Новые поступления и бронирование книг онлайн',
        be: 'Новыя паступленні і браніраванне кніг анлайн',
      },
      subtitle: {
        ru: 'Выбирайте новинки белорусской и мировой литературы, проверяйте наличие экземпляров и бронируйте в удобном филиале.',
        be: 'Выбірайце навінкі беларускай і сусветнай літаратуры, правярайце наяўнасць экзэмпляраў і браніруйце ў зручным філіяле.',
      },
      ctaPrimary: {
        ru: 'Перейти в каталог',
        be: 'Перайсці ў каталог',
      },
      targetPage: 'books',
      ctaSecondary: {
        ru: 'Услуги и правила записи',
        be: 'Паслугі і правілы запісу',
      },
      secondaryTargetPage: 'services',
    },
    {
      id: 'slide-events',
      image: '/assets/hero/hero-events.webp',
      title: {
        ru: 'Лекции, выставки, поэтические вечера и семейные программы',
        be: 'Лекцыі, выставы, паэтычныя вечары і сямейныя праграмы',
      },
      subtitle: {
        ru: 'Открытые встречи с писателями, книжные клубы и творческие чтения каждую неделю в библиотеках Минска.',
        be: 'Адкрытыя сустрэчы з пісьменнікамі, кніжныя клубы і творчыя чытанні кожны тыдзень у бібліятэках Мінска.',
      },
      ctaPrimary: {
        ru: 'Смотреть афишу',
        be: 'Глядзець афішу',
      },
      targetPage: 'events',
      ctaSecondary: {
        ru: 'Новости сети',
        be: 'Навіны сеткі',
      },
      secondaryTargetPage: 'news',
    },
  ];

  useEffect(() => {
    if (heroPaused) return;
    const timer = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [heroPaused, heroSlides.length]);

  const dateOptions = useMemo(
    () => getUniqueEventDates(events, lang),
    [events, lang]
  );

  const filteredEvents = useMemo(
    () =>
      filterEvents(events, {
        weekday: 'all',
        isoDates: selectedIsoDates,
        branchId,
        age,
      }),
    [events, selectedIsoDates, branchId, age]
  );

  const afishaPages = useMemo(
    () => paginateItems(filteredEvents, 3),
    [filteredEvents]
  );

  const handleDatesChange = (dates: string[]) => {
    setSelectedIsoDates(dates);
    setAfishaSlideIdx(0);
  };

  const handleBranchChange = (nextBranchId: string) => {
    setBranchId(nextBranchId);
    setAfishaSlideIdx(0);
  };

  const handleAgeChange = (nextAge: AgeRating | 'all') => {
    setAge(nextAge);
    setAfishaSlideIdx(0);
  };

  const handleResetFilters = () => {
    setSelectedIsoDates([]);
    setBranchId('all');
    setAge('all');
    setAfishaSlideIdx(0);
  };

  useEffect(() => {
    if (afishaPaused || afishaPages.length <= 1) return;
    const timer = window.setInterval(() => {
      setAfishaSlideIdx((prev) => (prev + 1) % afishaPages.length);
    }, 7000);
    return () => window.clearInterval(timer);
  }, [afishaPaused, afishaPages.length]);

  const newsPages = useMemo(() => paginateItems(news, 3), [news]);

  useEffect(() => {
    if (newsPaused || newsPages.length <= 1) return;
    const timer = window.setInterval(() => {
      setNewsSlideIdx((prev) => (prev + 1) % newsPages.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [newsPaused, newsPages.length]);

  const bookPages = useMemo(() => paginateItems(books, 4), [books]);

  useEffect(() => {
    if (booksPaused || bookPages.length <= 1) return;
    const timer = window.setInterval(() => {
      setBooksSlideIdx((prev) => (prev + 1) % bookPages.length);
    }, 7500);
    return () => window.clearInterval(timer);
  }, [booksPaused, bookPages.length]);

  const getBranchName = (id: string) => {
    const b = branches.find((item) => item.id === id);
    return b ? getText(b.name, lang) : '';
  };

  const sideArrowClass =
    'absolute top-1/2 -translate-y-1/2 z-20 p-1.5 lg:p-2 rounded-full bg-surface/90 border border-border-warm shadow-sm lg:rounded-none lg:bg-transparent lg:border-0 lg:shadow-none text-ink/70 hover:text-ochre transition-colors select-none';

  return (
    <div>
      {/* Full-Width Sliding Hero Showcase Banner */}
      <section
        className="relative w-full h-[380px] sm:h-[450px] lg:h-[500px] bg-ink overflow-hidden"
        onMouseEnter={() => setHeroPaused(true)}
        onMouseLeave={() => setHeroPaused(false)}
        onFocus={() => setHeroPaused(true)}
        onBlur={() => setHeroPaused(false)}
      >
        <div
          className="flex h-full transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: `translateX(-${heroIdx * 100}%)` }}
        >
          {heroSlides.map((slide, idx) => {
            const HeadingTag = idx === 0 ? 'h1' : 'h2';
            const isActiveSlide = idx === heroIdx;
            return (
              <div
                key={slide.id}
                aria-hidden={!isActiveSlide}
                inert={!isActiveSlide}
                className="relative w-full h-full shrink-0"
              >
                <img
                  src={slide.image}
                  alt={getText(slide.title, lang)}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-b from-[#1A1817]/55 via-[#1A1817]/65 to-[#1A1817]/80"
                  aria-hidden="true"
                />
                <div className="relative z-10 mx-auto max-w-[980px] h-full px-14 sm:px-16 flex flex-col items-center justify-center text-center space-y-4 sm:space-y-5">
                  <HeadingTag className="font-display text-xl sm:text-3xl lg:text-[38px] font-bold uppercase tracking-wide leading-snug text-white drop-shadow-sm">
                    {getText(slide.title, lang)}
                  </HeadingTag>
                  <p className="text-sm sm:text-base lg:text-lg text-white/90 max-w-2xl leading-relaxed drop-shadow-sm">
                    {getText(slide.subtitle, lang)}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => onNavigate(slide.targetPage)}
                      className="px-6 py-2.5 sm:px-7 sm:py-3 rounded-md bg-ochre text-ink text-sm font-bold tracking-wide hover:bg-ochre-hover transition-colors shadow-md"
                    >
                      {getText(slide.ctaPrimary, lang)}
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigate(slide.secondaryTargetPage)}
                      className="px-6 py-2.5 sm:px-7 sm:py-3 rounded-md border border-white/75 bg-white/10 backdrop-blur-[2px] text-white text-sm font-semibold tracking-wide hover:bg-white hover:text-ink transition-colors"
                    >
                      {getText(slide.ctaSecondary, lang)}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Bare minimalist side arrows aligned vertically with section carousel arrows */}
        <button
          type="button"
          onClick={() =>
            setHeroIdx((prev) => (prev - 1 + heroSlides.length) % heroSlides.length)
          }
          aria-label={lang === 'be' ? 'Папярэдні слайд' : 'Предыдущий слайд'}
          className="absolute left-2 sm:left-3 lg:left-[max(28px,calc(25%-312px))] lg:-translate-x-1/2 top-1/2 -translate-y-1/2 z-20 p-1.5 lg:p-2 text-white/80 hover:text-ochre transition-colors select-none"
        >
          <ChevronLeft className="h-8 w-8 lg:h-9 lg:w-9" strokeWidth={1.5} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setHeroIdx((prev) => (prev + 1) % heroSlides.length)}
          aria-label={lang === 'be' ? 'Наступны слайд' : 'Следующий слайд'}
          className="absolute right-2 sm:right-3 lg:right-[max(28px,calc(25%-312px))] lg:translate-x-1/2 top-1/2 -translate-y-1/2 z-20 p-1.5 lg:p-2 text-white/80 hover:text-ochre transition-colors select-none"
        >
          <ChevronRight className="h-8 w-8 lg:h-9 lg:w-9" strokeWidth={1.5} aria-hidden="true" />
        </button>

        {/* Slide Dots */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
          {heroSlides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setHeroIdx(idx)}
              aria-label={`Слайд ${idx + 1}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === heroIdx
                  ? 'w-7 bg-ochre'
                  : 'w-2 bg-white/60 hover:bg-white'
              }`}
            />
          ))}
        </div>
      </section>

      {/* Block 1: Афиша (единая строка фильтров с EventsPage + строгое выравнивание карточек с заголовком и ссылкой) */}
      <section
        className="py-10 sm:py-12 bg-surface"
        onMouseEnter={() => setAfishaPaused(true)}
        onMouseLeave={() => setAfishaPaused(false)}
        onFocus={() => setAfishaPaused(true)}
        onBlur={() => setAfishaPaused(false)}
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              {t(dict, 'secAfishaTitle', lang)}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('events')}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-ochre transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
            >
              <span>{t(dict, 'secAfishaAll', lang)}</span>
              <ArrowRight
                className="h-4 w-4 text-ochre transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Unified Borderless Filter Bar matching EventsPage & BooksPage font */}
          <div className="mb-6 flex flex-wrap items-center gap-2.5">
            <MultiDatePicker
              lang={lang}
              dateOptions={dateOptions}
              selectedDates={selectedIsoDates}
              onChange={handleDatesChange}
            />

            <select
              id="home-events-branch-select"
              aria-label={lang === 'be' ? 'Бібліятэка-філіял' : 'Библиотека-филиал'}
              value={branchId}
              onChange={(e) => handleBranchChange(e.target.value)}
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
                    onClick={() => handleAgeChange(active ? 'all' : rating)}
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
              onClick={handleResetFilters}
              disabled={selectedIsoDates.length === 0 && branchId === 'all' && age === 'all'}
              className="h-9 px-3 rounded-md border border-border-warm bg-surface text-sm font-normal text-ink hover:border-ochre hover:text-ochre disabled:opacity-45 disabled:pointer-events-none transition-colors whitespace-nowrap"
            >
              {lang === 'be' ? 'Скінуць' : 'Сбросить'}
            </button>
          </div>
        </div>

        {afishaPages.length === 0 ? (
          <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14">
            <div className="py-8 text-center text-sm text-muted">
              {lang === 'be'
                ? 'Па выбраных фільтрах мерапрыемствы не знойдзены.'
                : 'По выбранным фильтрам мероприятий не найдено.'}
            </div>
          </div>
        ) : (
          <div className="relative">
            {afishaPages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setAfishaSlideIdx(
                      (i) => (i - 1 + afishaPages.length) % afishaPages.length
                    )
                  }
                  aria-label={
                    lang === 'be' ? 'Папярэднія падзеі' : 'Предыдущие мероприятия'
                  }
                  className={`${sideArrowClass} left-2 sm:left-3 lg:left-[max(28px,calc(25%-312px))] lg:-translate-x-1/2`}
                >
                  <ChevronLeft className="h-7 w-7 lg:h-9 lg:w-9" strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAfishaSlideIdx((i) => (i + 1) % afishaPages.length)
                  }
                  aria-label={
                    lang === 'be' ? 'Наступныя падзеі' : 'Следующие мероприятия'
                  }
                  className={`${sideArrowClass} right-2 sm:right-3 lg:right-[max(28px,calc(25%-312px))] lg:translate-x-1/2`}
                >
                  <ChevronRight className="h-7 w-7 lg:h-9 lg:w-9" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </>
            )}

            <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14">
              <div className="overflow-hidden">
                <div
                  className="flex transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
                  style={{ transform: `translateX(-${afishaSlideIdx * 100}%)` }}
                >
                  {afishaPages.map((group, pIdx) => (
                    <div
                      key={pIdx}
                      aria-hidden={pIdx !== afishaSlideIdx}
                      inert={pIdx !== afishaSlideIdx}
                      className="w-full shrink-0 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                    >
                      {group.map((ev) => {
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
                                  <h3 className="font-display text-lg font-bold text-ink leading-snug">
                                    {getText(ev.title, lang)}
                                  </h3>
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
                                    <span className="line-clamp-2">{getBranchName(ev.branchId)}</span>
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
                  ))}
                </div>
              </div>

              {afishaPages.length > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  {afishaPages.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setAfishaSlideIdx(idx)}
                      aria-label={`${lang === 'be' ? 'Старонка афішы' : 'Страница афиши'} ${idx + 1}`}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        idx === afishaSlideIdx
                          ? 'w-7 bg-ochre'
                          : 'w-2 bg-border-warm hover:bg-muted'
                      }`}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Block 2: Новости (выравнивание карточек строго по заголовку и ссылке) */}
      <section
        className="py-10 sm:py-12 bg-paper"
        onMouseEnter={() => setNewsPaused(true)}
        onMouseLeave={() => setNewsPaused(false)}
        onFocus={() => setNewsPaused(true)}
        onBlur={() => setNewsPaused(false)}
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              {t(dict, 'secNewsTitle', lang)}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('news')}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-ochre transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <span>{t(dict, 'secNewsAll', lang)}</span>
              <ArrowRight
                className="h-4 w-4 text-ochre transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div className="relative">
          {newsPages.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setNewsSlideIdx(
                    (i) => (i - 1 + newsPages.length) % newsPages.length
                  )
                }
                aria-label={
                  lang === 'be' ? 'Папярэднія навіны' : 'Предыдущие новости'
                }
                className={`${sideArrowClass} left-2 sm:left-3 lg:left-[max(28px,calc(25%-312px))] lg:-translate-x-1/2`}
              >
                <ChevronLeft className="h-7 w-7 lg:h-9 lg:w-9" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setNewsSlideIdx((i) => (i + 1) % newsPages.length)
                }
                aria-label={
                  lang === 'be' ? 'Наступныя навіны' : 'Следующие новости'
                }
                className={`${sideArrowClass} right-2 sm:right-3 lg:right-[max(28px,calc(25%-312px))] lg:translate-x-1/2`}
              >
                <ChevronRight className="h-7 w-7 lg:h-9 lg:w-9" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </>
          )}

          <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14">
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateX(-${newsSlideIdx * 100}%)` }}
              >
                {newsPages.map((group, pIdx) => (
                  <div
                    key={pIdx}
                    aria-hidden={pIdx !== newsSlideIdx}
                    inert={pIdx !== newsSlideIdx}
                    className="w-full shrink-0 grid grid-cols-1 md:grid-cols-3 gap-6"
                  >
                    {group.map((item) => (
                      <article
                        key={`${pIdx}-${item.id}`}
                        onClick={() => onOpenNews(item)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onOpenNews(item);
                          }
                        }}
                        tabIndex={0}
                        role="button"
                        className="group rounded-lg border border-border-warm bg-surface overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-ochre"
                      >
                        <div className="aspect-[4/3] bg-sand overflow-hidden">
                          <SafeImage
                            src={item.image}
                            alt={getText(item.title, lang)}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                          <div className="space-y-2">
                            <h3 className="font-display text-base font-bold text-ink leading-snug">
                              {getText(item.title, lang)}
                            </h3>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                              <span className="inline-flex items-center gap-1.5 font-medium text-ink tabular-nums">
                                <CalendarDays className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                                <time dateTime={item.date}>{formatDateRu(item.date)}</time>
                              </span>
                              <span>{getText(item.category, lang)}</span>
                            </div>
                            <p className="text-sm text-muted line-clamp-3">
                              {getText(item.summary, lang)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenNews(item);
                            }}
                            className="w-full h-10 px-4 rounded-md bg-library text-sm font-semibold text-white hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
                          >
                            {t(dict, 'btnDetails', lang)}
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {newsPages.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                {newsPages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setNewsSlideIdx(idx)}
                    aria-label={`${lang === 'be' ? 'Старонка навін' : 'Страница новостей'} ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === newsSlideIdx
                        ? 'w-7 bg-ochre'
                        : 'w-2 bg-border-warm hover:bg-muted'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Block 3: Книжная полка (выравнивание карточек строго по заголовку и ссылке) */}
      <section
        className="py-10 sm:py-12 bg-surface"
        onMouseEnter={() => setBooksPaused(true)}
        onMouseLeave={() => setBooksPaused(false)}
        onFocus={() => setBooksPaused(true)}
        onBlur={() => setBooksPaused(false)}
      >
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              {t(dict, 'secBooksTitle', lang)}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('books')}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-ochre transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <span>{t(dict, 'secBooksAll', lang)}</span>
              <ArrowRight
                className="h-4 w-4 text-ochre transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        <div className="relative">
          {bookPages.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setBooksSlideIdx(
                    (i) => (i - 1 + bookPages.length) % bookPages.length
                  )
                }
                aria-label={
                  lang === 'be' ? 'Папярэднія кнігі' : 'Предыдущие книги'
                }
                className={`${sideArrowClass} left-2 sm:left-3 lg:left-[max(28px,calc(25%-312px))] lg:-translate-x-1/2`}
              >
                <ChevronLeft className="h-7 w-7 lg:h-9 lg:w-9" strokeWidth={1.5} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setBooksSlideIdx((i) => (i + 1) % bookPages.length)
                }
                aria-label={
                  lang === 'be' ? 'Наступныя кнігі' : 'Следующие книги'
                }
                className={`${sideArrowClass} right-2 sm:right-3 lg:right-[max(28px,calc(25%-312px))] lg:translate-x-1/2`}
              >
                <ChevronRight className="h-7 w-7 lg:h-9 lg:w-9" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </>
          )}

          <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14">
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateX(-${booksSlideIdx * 100}%)` }}
              >
                {bookPages.map((group, pIdx) => (
                  <div
                    key={pIdx}
                    aria-hidden={pIdx !== booksSlideIdx}
                    inert={pIdx !== booksSlideIdx}
                    className="w-full shrink-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
                  >
                    {group.map((book) => {
                      const isFav = favoriteBookIds.includes(book.id);
                      const isReserved = reservedBookIds.includes(book.id);
                      return (
                        <article
                          key={`${pIdx}-${book.id}`}
                          onClick={() => onOpenBook(book)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onOpenBook(book);
                            }
                          }}
                          tabIndex={0}
                          role="button"
                          className="group rounded-lg border border-border-warm bg-surface overflow-hidden flex flex-col cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-ochre"
                        >
                          <div className="relative">
                            <BookCoverArtwork book={book} lang={lang} className="aspect-[3/4]" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleFavoriteBook(book.id);
                              }}
                              aria-label={
                                isFav
                                  ? t(dict, 'btnBookFavoriteRemove', lang)
                                  : t(dict, 'btnBookFavoriteAdd', lang)
                              }
                              aria-pressed={isFav}
                              title={
                                isFav
                                  ? t(dict, 'btnBookFavoriteRemove', lang)
                                  : t(dict, 'btnBookFavoriteAdd', lang)
                              }
                              className={`absolute top-3 right-3 z-10 h-9 w-9 rounded-full border shadow-sm flex items-center justify-center transition-colors ${
                                isFav
                                  ? 'bg-surface border-ochre/45 text-ochre'
                                  : 'bg-surface/90 border-border-warm text-ink hover:text-ochre hover:bg-surface'
                              }`}
                            >
                              <Heart
                                className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`}
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                            <div className="space-y-1">
                              <h3 className="font-display text-base font-bold text-ink leading-snug line-clamp-2">
                                {getText(book.title, lang)}
                              </h3>
                              <p className="text-sm font-medium text-ink/85">{getText(book.author, lang)}</p>
                              <p className="text-xs text-muted truncate pt-0.5">
                                {getText(book.genre, lang)}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onOpenBook(book);
                              }}
                              className={`w-full h-10 px-4 rounded-md text-sm font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap ${
                                isReserved
                                  ? 'border border-library bg-library/10 text-library hover:bg-library/15'
                                  : 'bg-library text-white hover:bg-library-hover'
                              }`}
                            >
                              {isReserved
                                ? lang === 'be'
                                  ? 'Забраніравана'
                                  : 'Забронировано'
                                : t(dict, 'btnBookReserveShort', lang, 'Забронировать')}
                            </button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {bookPages.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-6">
                {bookPages.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setBooksSlideIdx(idx)}
                    aria-label={`${lang === 'be' ? 'Старонка кніг' : 'Страница книг'} ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === booksSlideIdx
                        ? 'w-7 bg-ochre'
                        : 'w-2 bg-border-warm hover:bg-muted'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Block 4: Наши библиотеки (Виджет Яндекс.Карт) */}
      <section className="py-10 sm:py-12 bg-paper">
        <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-ink">
              {t(dict, 'secMapTitle', lang)}
            </h2>
            <button
              type="button"
              onClick={() => onNavigate('branches')}
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink hover:text-ochre transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <span>{t(dict, 'navBranches', lang)}</span>
              <ArrowRight
                className="h-4 w-4 text-ochre transition-transform group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>
          </div>

          <YandexMapWidget branches={branches} lang={lang} initialBranchId="central" />
        </div>
      </section>
    </div>
  );
};
