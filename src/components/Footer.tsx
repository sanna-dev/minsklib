import React from 'react';
import { Mail, MapPin } from 'lucide-react';
import type { Language, PageId, TranslationMap } from '../types/library';
import { t } from '../utils/filters';
import { scrollPageToTopWithJquery } from '../utils/jqueryEffects';

interface FooterProps {
  lang: Language;
  dict: TranslationMap;
  onNavigate: (page: PageId) => void;
}

const SOCIAL_LINKS = [
  {
    name: 'Telegram',
    href: 'https://t.me/minsk_publib_by',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <path d="M21 5L3 12.2l5.4 2.1L18 8l-7.2 7.5-.3 4.3 3-2.9 4.7 3.4L21 5z" strokeLinejoin="round" />
      </svg>
    ),
  },
  {
    name: 'VK',
    href: 'https://vk.ru/minsk_publib',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
        <path d="M12.8 17.4c-5.8 0-9.1-3.9-9.2-10.4h2.9c.1 4.8 2.2 6.8 3.9 7.2V7h2.7v4.1c1.7-.2 3.4-2 4-4.1h2.7c-.5 2.5-2.3 4.4-3.7 5.2 1.4.6 3.5 2.2 4.3 5.2h-3c-.6-2-2.2-3.5-4.3-3.7v3.7h-.3z" />
      </svg>
    ),
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/cbkupalovka',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    name: 'Facebook',
    href: 'https://www.facebook.com/cbKupalovka/',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
        <path d="M13.5 21v-7.5h2.5l.4-3h-2.9V8.6c0-.9.3-1.5 1.5-1.5h1.6V4.4c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1v2.1H7.7v3h2.5V21h3.3z" />
      </svg>
    ),
  },
  {
    name: 'YouTube',
    href: 'https://www.youtube.com/channel/UCkPoqgm0UIyq3vgssCUHpBQ',
    svg: (
      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
        <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
        <path d="M10 9.5l5.5 2.5-5.5 2.5v-5z" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
];

export const Footer: React.FC<FooterProps> = ({ lang, dict, onNavigate }) => {

  const scrollToTop = () => {
    scrollPageToTopWithJquery(400);
  };

  return (
    <footer className="bg-library-hover text-white">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10">
          {/* Column 1: Portal Brand */}
          <div className="lg:col-span-4 space-y-4">
            <a
              href="#home"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('home');
              }}
              className="inline-flex items-center gap-2.5 group"
            >
              <img
                src="/assets/logo-light.svg"
                alt=""
                width={34}
                height={34}
                aria-hidden="true"
                className="h-[34px] w-[34px] shrink-0"
              />
              <span className="font-display text-lg font-bold tracking-tight text-white">
                {t(dict, 'siteTitle', lang, 'МинскЛиб')}
              </span>
            </a>
            <p className="text-xs sm:text-sm text-[#E4DDD0] leading-relaxed max-w-sm">
              {lang === 'be'
                ? 'ДУ «Цэнтралізаваная сістэма дзяржаўных публічных бібліятэк г. Мінска». Адзіны інфармацыйна-культурны партал.'
                : 'ГУ «Централизованная система государственных публичных библиотек г. Минска». Единый информационно-культурный портал.'}
            </p>
            <div className="space-y-1.5 text-xs text-[#E4DDD0]">
              <p className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  {lang === 'be'
                    ? '220123, г. Мінск, вул. Веры Харужай, д. 16'
                    : '220123, г. Минск, ул. Веры Хоружей, д. 16'}
                </span>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                <a href="mailto:cb@publib.by" className="hover:text-ochre transition-colors">
                  cb@publib.by
                </a>
              </p>
            </div>
          </div>

          {/* Column 2: Библиотечная сеть */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-ochre">
              {lang === 'be' ? 'Бібліятэчная сетка' : 'Библиотечная сеть'}
            </h3>
            <ul className="space-y-2 text-sm text-[#EDE7DB]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('home')}
                  className="hover:text-ochre transition-colors text-left"
                >
                  {t(dict, 'navHome', lang)}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('central')}
                  className="hover:text-ochre transition-colors text-left"
                >
                  {t(dict, 'navCentral', lang)}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('branches')}
                  className="hover:text-ochre transition-colors text-left"
                >
                  {lang === 'be' ? 'Бібліятэкі-філіялы' : 'Библиотеки-филиалы'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('services')}
                  className="hover:text-ochre transition-colors text-left"
                >
                  {lang === 'be' ? 'Паслугі і правілы запісу' : 'Услуги и правила записи'}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 3: Читателям */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-ochre">
              {lang === 'be' ? 'Чытачам' : 'Читателям'}
            </h3>
            <ul className="space-y-2 text-sm text-[#EDE7DB]">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('events')}
                  className="hover:text-ochre transition-colors text-left"
                >
                  {lang === 'be' ? 'Афіша мерапрыемстваў' : 'Афиша мероприятий'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('news')}
                  className="hover:text-ochre transition-colors text-left"
                >
                  {lang === 'be' ? 'Навіны сеткі' : 'Новости сети'}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('books')}
                  className="hover:text-ochre transition-colors text-left"
                >
                  {t(dict, 'navBooks', lang)}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate('profile')}
                  className="hover:text-ochre transition-colors text-left"
                >
                  {t(dict, 'btnProfile', lang)}
                </button>
              </li>
            </ul>
          </div>

          {/* Column 4: Обратная связь и соцсети */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-ochre">
              {lang === 'be' ? 'Зваротная сувязь' : 'Обратная связь'}
            </h3>
            <div className="space-y-2 text-sm text-[#EDE7DB]">
              <button
                type="button"
                onClick={() => onNavigate('contacts')}
                className="hover:text-ochre transition-colors text-left block"
              >
                {lang === 'be'
                  ? 'Кантакты і пытанне бібліятэкару'
                  : 'Контакты и вопрос библиотекарю'}
              </button>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-[#D3CBBF]">
                {lang === 'be' ? 'Мы ў сацыяльных сетках:' : 'Мы в социальных сетях:'}
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {SOCIAL_LINKS.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.name}
                    title={item.name}
                    className="h-9 w-9 rounded-md border border-white/20 bg-white/10 flex items-center justify-center text-white hover:bg-ochre hover:text-ink hover:border-ochre transition-colors"
                  >
                    {item.svg}
                  </a>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="px-4 py-1.5 rounded-md border border-white/25 bg-white/10 text-xs font-semibold text-white hover:bg-ochre hover:text-ink hover:border-ochre transition-colors"
            >
              {t(dict, 'btnScrollTop', lang)}
            </button>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-7 pt-5 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#D3CBBF]">
          <div>{t(dict, 'footerRights', lang)}</div>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <a
              href="/assets/aistudio/bel.var.karystanne-bibl_7a321187.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-ochre transition-colors underline underline-offset-4 decoration-ochre"
            >
              {lang === 'be' ? 'Правілы карыстання' : 'Правила пользования'}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
