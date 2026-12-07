import React, { useEffect, useRef, useState } from 'react';
import { User } from 'lucide-react';
import type { Language, PageId, TranslationMap, UserProfile } from '../types/library';
import { getDisplayFirstName, t } from '../utils/filters';
import { BrandLogo } from './BrandLogo';
import { BelarusFlagSvg, MinskCoatOfArmsSvg } from './StateSymbols';

interface HeaderProps {
  currentPage: PageId;
  lang: Language;
  dict: TranslationMap;
  user: UserProfile | null;
  accountJustLoggedIn: boolean;
  onNavigate: (page: PageId) => void;
  onChangeLang: (lang: Language) => void;
  onOpenLogin: () => void;
  onOpenRegister: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentPage,
  lang,
  dict,
  user,
  accountJustLoggedIn,
  onNavigate,
  onChangeLang,
  onOpenLogin,
  onOpenRegister,
}) => {
  const [openDropdown, setOpenDropdown] = useState<'libraries' | 'events' | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const closeTimeoutRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
      if (closeTimeoutRef.current) window.clearTimeout(closeTimeoutRef.current);
    };
  }, []);

  const handleMouseEnterDropdown = (name: 'libraries' | 'events') => {
    if (closeTimeoutRef.current) {
      window.clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpenDropdown(name);
  };

  const handleMouseLeaveDropdown = () => {
    closeTimeoutRef.current = window.setTimeout(() => {
      setOpenDropdown(null);
    }, 160);
  };

  const navigateTo = (page: PageId) => {
    onNavigate(page);
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  };

  const isLibrariesActive = currentPage === 'central' || currentPage === 'branches';
  const isEventsActive = currentPage === 'events' || currentPage === 'news';

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-40 bg-surface border-b border-border-warm lg:border-b-0"
    >
      {/* Top Tier: Brand + State Symbols + Language Switch + Reader Account */}
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 h-16 flex items-center justify-between gap-2 sm:gap-4">
        <div className="flex items-center gap-2.5 sm:gap-4 min-w-0">
          <BrandLogo
            title={t(dict, 'siteTitle', lang, 'МинскЛиб')}
            onClick={() => navigateTo('home')}
          />
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <BelarusFlagSvg
              className="h-[17px] w-[28px] sm:h-5 sm:w-[34px]"
              title={
                lang === 'be'
                  ? 'Дзяржаўны сцяг Рэспублікі Беларусь'
                  : 'Государственный флаг Республики Беларусь'
              }
            />
            <MinskCoatOfArmsSvg
              className="h-6 w-5 sm:h-7 sm:w-6"
              title={lang === 'be' ? 'Герб горада Мінска' : 'Герб города Минска'}
            />
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-5 shrink-0">
          {/* Plain compact inline language links: РУС / БЕЛ */}
          <div
            role="group"
            aria-label={lang === 'be' ? 'Выбар мовы інтэрфейсу' : 'Выбор языка интерфейса'}
            className="flex items-center gap-2 text-[11px] sm:text-xs tracking-wide"
          >
            <button
              type="button"
              onClick={() => onChangeLang('ru')}
              aria-pressed={lang === 'ru'}
              className={`py-0.5 transition-colors ${
                lang === 'ru'
                  ? 'font-medium text-ink underline underline-offset-4 decoration-ochre decoration-[1.5px]'
                  : 'font-normal text-muted hover:text-ochre'
              }`}
            >
              РУС
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('be')}
              aria-pressed={lang === 'be'}
              className={`py-0.5 transition-colors ${
                lang === 'be'
                  ? 'font-medium text-ink underline underline-offset-4 decoration-ochre decoration-[1.5px]'
                  : 'font-normal text-muted hover:text-ochre'
              }`}
            >
              БЕЛ
            </button>
          </div>

          {/* Account Display / Auth Buttons */}
          <div className="hidden sm:flex items-center gap-2">
            {user ? (
              <button
                type="button"
                onClick={() => navigateTo('profile')}
                className={`inline-flex items-center gap-2.5 py-1 text-sm font-semibold text-ink hover:text-ochre transition-colors ${
                  accountJustLoggedIn ? 'animate-account-welcome text-ochre' : ''
                }`}
              >
                <span className="max-w-[160px] truncate">{getDisplayFirstName(user)}</span>
                <span className="h-8 w-8 rounded-full border border-border-warm bg-sand/70 flex items-center justify-center overflow-hidden shrink-0">
                  {user.avatarDataUrl ? (
                    <img
                      src={user.avatarDataUrl}
                      alt={getDisplayFirstName(user)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-4 w-4 text-ochre" aria-hidden="true" />
                  )}
                </span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onOpenLogin}
                  className="h-9 px-4 rounded-md border border-border-warm bg-surface text-sm font-semibold text-ink hover:border-ochre hover:text-ochre transition-colors whitespace-nowrap"
                >
                  {t(dict, 'btnLogin', lang, 'Вход')}
                </button>
                <button
                  type="button"
                  onClick={onOpenRegister}
                  className="h-9 px-4 rounded-md bg-ochre text-sm font-semibold text-ink hover:bg-ochre-hover transition-colors whitespace-nowrap"
                >
                  {t(dict, 'btnRegister', lang, 'Регистрация')}
                </button>
              </>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden h-9 px-3 rounded-md border border-border-warm bg-paper text-sm font-semibold text-ink hover:border-ochre hover:text-ochre transition-colors"
          >
            {mobileMenuOpen
              ? lang === 'be'
                ? 'Закрыць'
                : 'Закрыть'
              : 'Меню'}
          </button>
        </div>
      </div>

      {/* Dedicated Colored Lower Navigation Bar Block (Desktop) */}
      <div className="hidden lg:block bg-library text-white">
        <nav
          aria-label={lang === 'be' ? 'Асноўная навігацыя' : 'Основная навигация'}
          className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 h-14 flex items-center justify-between gap-6 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => navigateTo('home')}
            className={`relative h-full flex items-center whitespace-nowrap shrink-0 transition-colors ${
              currentPage === 'home'
                ? 'text-white font-semibold'
                : 'text-white/90 hover:text-white'
            }`}
          >
            <span>{t(dict, 'navHome', lang, 'Главная')}</span>
            {currentPage === 'home' && (
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 bottom-0 h-[3px] bg-ochre"
              />
            )}
          </button>

          {/* Hover + Click Dropdown: Наши библиотеки */}
          <div
            className="relative h-full flex items-center"
            onMouseEnter={() => handleMouseEnterDropdown('libraries')}
            onMouseLeave={handleMouseLeaveDropdown}
          >
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'libraries' ? null : 'libraries'))
              }
              aria-expanded={openDropdown === 'libraries'}
              className={`relative h-full inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                isLibrariesActive
                  ? 'text-white font-semibold'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              <span>{t(dict, 'navLibraries', lang, 'Наши библиотеки')}</span>
              <span
                aria-hidden="true"
                className={`inline-block w-1.5 h-1.5 border-r-[1.75px] border-b-[1.75px] border-current transition-transform duration-200 ${
                  openDropdown === 'libraries'
                    ? '-rotate-[135deg] translate-y-[1px]'
                    : 'rotate-45 -translate-y-[1px]'
                }`}
              />
              {isLibrariesActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 bottom-0 h-[3px] bg-ochre"
                />
              )}
            </button>
            {openDropdown === 'libraries' && (
              <div className="animate-dropdown absolute -left-4 top-full w-auto min-w-[260px] rounded-b-lg border border-t-0 border-border-warm bg-surface p-2 shadow-xl z-50">
                <button
                  type="button"
                  onClick={() => navigateTo('central')}
                  className={`w-full text-left px-2 py-2.5 rounded-md text-sm whitespace-nowrap transition-colors ${
                    currentPage === 'central'
                      ? 'bg-sand text-ink font-semibold'
                      : 'text-ink hover:bg-paper hover:text-ochre'
                  }`}
                >
                  {t(dict, 'navCentral', lang, 'Центральная библиотека им. Янки Купалы')}
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('branches')}
                  className={`w-full text-left px-2 py-2.5 rounded-md text-sm whitespace-nowrap transition-colors ${
                    currentPage === 'branches'
                      ? 'bg-sand text-ink font-semibold'
                      : 'text-ink hover:bg-paper hover:text-ochre'
                  }`}
                >
                  {t(dict, 'navBranches', lang, 'Филиалы')}
                </button>
              </div>
            )}
          </div>

          {/* Hover + Click Dropdown: Мероприятия */}
          <div
            className="relative h-full flex items-center"
            onMouseEnter={() => handleMouseEnterDropdown('events')}
            onMouseLeave={handleMouseLeaveDropdown}
          >
            <button
              type="button"
              onClick={() =>
                setOpenDropdown((prev) => (prev === 'events' ? null : 'events'))
              }
              aria-expanded={openDropdown === 'events'}
              className={`relative h-full inline-flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                isEventsActive
                  ? 'text-white font-semibold'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              <span>{t(dict, 'navEventsGroup', lang, 'Мероприятия')}</span>
              <span
                aria-hidden="true"
                className={`inline-block w-1.5 h-1.5 border-r-[1.75px] border-b-[1.75px] border-current transition-transform duration-200 ${
                  openDropdown === 'events'
                    ? '-rotate-[135deg] translate-y-[1px]'
                    : 'rotate-45 -translate-y-[1px]'
                }`}
              />
              {isEventsActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 right-0 bottom-0 h-[3px] bg-ochre"
                />
              )}
            </button>
            {openDropdown === 'events' && (
              <div className="animate-dropdown absolute -left-4 top-full w-60 rounded-b-lg border border-t-0 border-border-warm bg-surface p-2 shadow-xl z-50">
                <button
                  type="button"
                  onClick={() => navigateTo('events')}
                  className={`w-full text-left px-2 py-2.5 rounded-md text-sm transition-colors ${
                    currentPage === 'events'
                      ? 'bg-sand text-ink font-semibold'
                      : 'text-ink hover:bg-paper hover:text-ochre'
                  }`}
                >
                  {t(dict, 'navAfisha', lang, 'Афиша')}
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('news')}
                  className={`w-full text-left px-2 py-2.5 rounded-md text-sm transition-colors ${
                    currentPage === 'news'
                      ? 'bg-sand text-ink font-semibold'
                      : 'text-ink hover:bg-paper hover:text-ochre'
                  }`}
                >
                  {t(dict, 'navNews', lang, 'Новости')}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => navigateTo('services')}
            className={`relative h-full flex items-center whitespace-nowrap shrink-0 transition-colors ${
              currentPage === 'services'
                ? 'text-white font-semibold'
                : 'text-white/90 hover:text-white'
            }`}
          >
            <span>{t(dict, 'navServices', lang, 'Услуги')}</span>
            {currentPage === 'services' && (
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 bottom-0 h-[3px] bg-ochre"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigateTo('books')}
            className={`relative h-full flex items-center whitespace-nowrap shrink-0 transition-colors ${
              currentPage === 'books'
                ? 'text-white font-semibold'
                : 'text-white/90 hover:text-white'
            }`}
          >
            <span>{t(dict, 'navBooks', lang, 'Книжная полка')}</span>
            {currentPage === 'books' && (
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 bottom-0 h-[3px] bg-ochre"
              />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigateTo('contacts')}
            className={`relative h-full flex items-center whitespace-nowrap shrink-0 transition-colors ${
              currentPage === 'contacts'
                ? 'text-white font-semibold'
                : 'text-white/90 hover:text-white'
            }`}
          >
            <span>{t(dict, 'navContacts', lang, 'Контакты')}</span>
            {currentPage === 'contacts' && (
              <span
                aria-hidden="true"
                className="absolute left-0 right-0 bottom-0 h-[3px] bg-ochre"
              />
            )}
          </button>
        </nav>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-border-warm bg-surface px-5 sm:px-8 py-4 space-y-3">
          <nav
            aria-label={lang === 'be' ? 'Мабільная навігацыя' : 'Мобильная навигация'}
            className="flex flex-col gap-1"
          >
            <button
              type="button"
              onClick={() => navigateTo('home')}
              className={`text-left px-3 py-2 rounded-md text-sm font-semibold ${
                currentPage === 'home' ? 'bg-sand text-ink' : 'text-ink'
              }`}
            >
              {t(dict, 'navHome', lang)}
            </button>
            <div className="px-3 pt-2 pb-1 text-xs font-semibold text-muted">
              {t(dict, 'navLibraries', lang)}
            </div>
            <button
              type="button"
              onClick={() => navigateTo('central')}
              className={`text-left pl-6 pr-3 py-2 rounded-md text-sm ${
                currentPage === 'central' ? 'bg-sand text-ink font-semibold' : 'text-ink'
              }`}
            >
              {t(dict, 'navCentral', lang)}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('branches')}
              className={`text-left pl-6 pr-3 py-2 rounded-md text-sm ${
                currentPage === 'branches' ? 'bg-sand text-ink font-semibold' : 'text-ink'
              }`}
            >
              {t(dict, 'navBranches', lang)}
            </button>
            <div className="px-3 pt-2 pb-1 text-xs font-semibold text-muted">
              {t(dict, 'navEventsGroup', lang)}
            </div>
            <button
              type="button"
              onClick={() => navigateTo('events')}
              className={`text-left pl-6 pr-3 py-2 rounded-md text-sm ${
                currentPage === 'events' ? 'bg-sand text-ink font-semibold' : 'text-ink'
              }`}
            >
              {t(dict, 'navAfisha', lang)}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('news')}
              className={`text-left pl-6 pr-3 py-2 rounded-md text-sm ${
                currentPage === 'news' ? 'bg-sand text-ink font-semibold' : 'text-ink'
              }`}
            >
              {t(dict, 'navNews', lang)}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('services')}
              className={`text-left px-3 py-2 rounded-md text-sm font-semibold ${
                currentPage === 'services' ? 'bg-sand text-ink' : 'text-ink'
              }`}
            >
              {t(dict, 'navServices', lang)}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('books')}
              className={`text-left px-3 py-2 rounded-md text-sm font-semibold ${
                currentPage === 'books' ? 'bg-sand text-ink' : 'text-ink'
              }`}
            >
              {t(dict, 'navBooks', lang)}
            </button>
            <button
              type="button"
              onClick={() => navigateTo('contacts')}
              className={`text-left px-3 py-2 rounded-md text-sm font-semibold ${
                currentPage === 'contacts' ? 'bg-sand text-ink' : 'text-ink'
              }`}
            >
              {t(dict, 'navContacts', lang)}
            </button>
          </nav>

          <div className="sm:hidden pt-3 border-t border-border-warm flex items-center gap-2">
            {user ? (
              <button
                type="button"
                onClick={() => navigateTo('profile')}
                className="flex-1 inline-flex items-center justify-center gap-2.5 py-1.5 text-sm font-semibold text-ink hover:text-ochre truncate"
              >
                <span className="truncate">{getDisplayFirstName(user)}</span>
                <span className="h-8 w-8 rounded-full border border-border-warm bg-sand/70 flex items-center justify-center overflow-hidden shrink-0">
                  {user.avatarDataUrl ? (
                    <img
                      src={user.avatarDataUrl}
                      alt={getDisplayFirstName(user)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User className="h-4 w-4 text-ochre" aria-hidden="true" />
                  )}
                </span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    onOpenLogin();
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 h-9 px-3 rounded-md border border-border-warm text-sm font-semibold text-ink hover:border-ochre hover:text-ochre transition-colors"
                >
                  {t(dict, 'btnLogin', lang)}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onOpenRegister();
                    setMobileMenuOpen(false);
                  }}
                  className="flex-1 h-9 px-3 rounded-md bg-ochre text-sm font-semibold text-ink hover:bg-ochre-hover transition-colors"
                >
                  {t(dict, 'btnRegister', lang)}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
