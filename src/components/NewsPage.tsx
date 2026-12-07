import React, { useEffect, useState } from 'react';
import { CalendarDays, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Language, NewsItem, PageId, TranslationMap } from '../types/library';
import { formatDateRu, getText, t } from '../utils/filters';
import { Breadcrumbs } from './Breadcrumbs';
import { SafeImage } from './SafeImage';

interface NewsPageProps {
  lang: Language;
  dict: TranslationMap;
  news: NewsItem[];
  onNavigate: (page: PageId) => void;
  onOpenNews: (item: NewsItem) => void;
}

export const NewsPage: React.FC<NewsPageProps> = ({
  lang,
  dict,
  news,
  onNavigate,
  onOpenNews,
}) => {
  const featured = news.filter((item) => item.featured);
  const slides = featured.length > 0 ? featured : news.slice(0, 4);
  const [slideIdx, setSlideIdx] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [paused, slides.length]);

  const sideArrowClass =
    'absolute top-1/2 -translate-y-1/2 z-20 p-1.5 lg:p-2 rounded-full bg-surface/90 border border-border-warm shadow-sm lg:rounded-none lg:bg-transparent lg:border-0 lg:shadow-none text-ink/70 hover:text-ochre transition-colors select-none';

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 py-7 sm:py-9 space-y-8">
      <header className="space-y-2">
        <Breadcrumbs
          lang={lang}
          dict={dict}
          onNavigate={onNavigate}
          items={[
            { label: t(dict, 'navEventsGroup', lang), page: 'events' },
            { label: t(dict, 'navNews', lang) },
          ]}
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          {t(dict, 'navNews', lang)}
        </h1>
      </header>

      {/* Featured Weekly Spotlight Matching HomePage Carousel Style, Arrows, Smooth Slide, and Dots */}
      {slides.length > 0 && (
        <section
          aria-label={lang === 'be' ? 'Галоўныя падзеі тыдня' : 'Главные события недели'}
          className="space-y-5"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
            {lang === 'be' ? 'Галоўныя падзеі тыдня' : 'Главные события недели'}
          </h2>

          <div className="relative">
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setSlideIdx((i) => (i - 1 + slides.length) % slides.length)
                  }
                  aria-label={lang === 'be' ? 'Папярэдняя падзея' : 'Предыдущее событие'}
                  className={`${sideArrowClass} left-2 sm:left-3 lg:-left-11`}
                >
                  <ChevronLeft className="h-7 w-7 lg:h-9 lg:w-9" strokeWidth={1.5} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setSlideIdx((i) => (i + 1) % slides.length)}
                  aria-label={lang === 'be' ? 'Наступная падзея' : 'Следующее событие'}
                  className={`${sideArrowClass} right-2 sm:right-3 lg:-right-11`}
                >
                  <ChevronRight className="h-7 w-7 lg:h-9 lg:w-9" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </>
            )}

            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)]"
                style={{ transform: `translateX(-${slideIdx * 100}%)` }}
              >
                {slides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    aria-hidden={idx !== slideIdx}
                    inert={idx !== slideIdx}
                    className="w-full shrink-0 py-1"
                  >
                    <article
                      onClick={() => onOpenNews(slide)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onOpenNews(slide);
                        }
                      }}
                      tabIndex={0}
                      role="button"
                      className="rounded-lg border border-border-warm bg-surface overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-ochre"
                    >
                      <div className="lg:col-span-7 aspect-[16/10] lg:aspect-auto lg:h-[360px] bg-sand overflow-hidden">
                        <SafeImage
                          src={slide.image}
                          alt={getText(slide.title, lang)}
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-5">
                        <div className="space-y-3">
                          <h3 className="font-display text-xl sm:text-2xl font-bold text-ink leading-snug text-balance">
                            {getText(slide.title, lang)}
                          </h3>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                            <span className="inline-flex items-center gap-1.5 font-medium text-ink tabular-nums">
                              <CalendarDays className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                              <time dateTime={slide.date}>{formatDateRu(slide.date)}</time>
                            </span>
                            <span>{getText(slide.category, lang)}</span>
                          </div>
                          <p className="text-sm text-muted leading-relaxed line-clamp-4">
                            {getText(slide.summary, lang)}
                          </p>
                        </div>

                        <div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onOpenNews(slide);
                            }}
                            className="h-10 px-5 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
                          >
                            {t(dict, 'btnDetails', lang)}
                          </button>
                        </div>
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>

            {slides.length > 1 && (
              <div className="flex items-center justify-center gap-2 mt-5">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlideIdx(idx)}
                    aria-label={`${lang === 'be' ? 'Падзея тыдня' : 'Событие недели'} ${idx + 1}`}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      idx === slideIdx
                        ? 'w-7 bg-ochre'
                        : 'w-2 bg-border-warm hover:bg-muted'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Full News Feed Grid */}
      <section className="space-y-5">
        <h2 className="font-display text-xl sm:text-2xl font-bold text-ink">
          {lang === 'be' ? 'Стужка навін' : 'Лента новостей'}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {news.map((item) => (
            <article
              key={item.id}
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
                  <h3 className="font-display text-lg font-bold text-ink leading-snug">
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
      </section>
    </div>
  );
};
