/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import type {
  Book,
  BookReservation,
  Branch,
  Language,
  LibraryEvent,
  NewsItem,
  PageId,
  ToastMessage,
  UserProfile,
} from './types/library';
import {
  filterValidReservations,
  formatFullName,
  formatPickupDeadline,
  getDisplayFirstName,
  getText,
  hashPasswordSimple,
} from './utils/filters';
import {
  bindScrollTrackerWithJquery,
  scrollPageToTopWithJquery,
  syncDocumentLangAndTitleWithJquery,
} from './utils/jqueryEffects';
import { loadPortalXmlData, type PortalXmlData } from './utils/xmlLoader';
import { BooksPage } from './components/BooksPage';
import { BranchesPage } from './components/BranchesPage';
import { CentralLibraryPage } from './components/CentralLibraryPage';
import { ContactsPage } from './components/ContactsPage';
import { EventsPage } from './components/EventsPage';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HomePage } from './components/HomePage';
import {
  AuthModal,
  BookModal,
  BranchMapModal,
  ConfirmModal,
  EventModal,
  NewsModal,
  type RegisterPayload,
} from './components/Modals';
import { NewsPage } from './components/NewsPage';
import { ProfilePage, type ProfileUpdatePayload } from './components/ProfilePage';
import { ServicesPage } from './components/ServicesPage';
import { ToastContainer } from './components/ToastContainer';

const LS_LANG_KEY = 'reading_minsk_lang';
const LS_USERS_KEY = 'reading_minsk_users';
const LS_SESSION_KEY = 'reading_minsk_active_user_id';

function readInitialLang(): Language {
  try {
    const saved = localStorage.getItem(LS_LANG_KEY);
    return saved === 'be' ? 'be' : 'ru';
  } catch {
    return 'ru';
  }
}

function normalizeStoredUser(raw: Partial<UserProfile>): UserProfile | null {
  if (!raw.id || !raw.email) return null;
  const fallbackParts = (raw.fullName ?? '').trim().split(/\s+/);
  const lastName = (raw.lastName ?? '').trim() || fallbackParts[0] || 'Читатель';
  const firstName = (raw.firstName ?? '').trim() || fallbackParts[1] || '';
  const patronymic = (raw.patronymic ?? '').trim() || fallbackParts[2] || '';
  const fullName =
    raw.fullName && raw.fullName.trim().length > 0
      ? raw.fullName
      : formatFullName({ lastName, firstName, patronymic });

  return {
    id: raw.id,
    lastName,
    firstName,
    patronymic,
    fullName,
    email: raw.email,
    cardNumber: raw.cardNumber ?? 'МБ-10421',
    passwordHash: raw.passwordHash ?? '',
    avatarDataUrl: raw.avatarDataUrl,
    favoriteBookIds: Array.isArray(raw.favoriteBookIds) ? raw.favoriteBookIds : [],
    reservedBooks: Array.isArray(raw.reservedBooks) ? raw.reservedBooks : [],
    registeredEventIds: Array.isArray(raw.registeredEventIds)
      ? raw.registeredEventIds
      : [],
  };
}

function readStoredUsers(): UserProfile[] {
  try {
    const raw = localStorage.getItem(LS_USERS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => normalizeStoredUser(item))
      .filter((u): u is UserProfile => Boolean(u));
  } catch {
    return [];
  }
}

function readInitialUser(): UserProfile | null {
  try {
    const activeId = localStorage.getItem(LS_SESSION_KEY);
    if (!activeId) return null;
    const users = readStoredUsers();
    return users.find((u) => u.id === activeId) ?? null;
  } catch {
    return null;
  }
}

function saveUserList(users: UserProfile[]): void {
  try {
    localStorage.setItem(LS_USERS_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage quota errors
  }
}

export default function App() {
  const [lang, setLang] = useState<Language>(readInitialLang);
  const [currentPage, setCurrentPage] = useState<PageId>('home');
  const [data, setData] = useState<PortalXmlData | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [user, setUser] = useState<UserProfile | null>(readInitialUser);
  const [accountJustLoggedIn, setAccountJustLoggedIn] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(
    null
  );
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeEvent, setActiveEvent] = useState<LibraryEvent | null>(null);
  const [activeNews, setActiveNews] = useState<NewsItem | null>(null);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [activeMapBranch, setActiveMapBranch] = useState<Branch | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<
    | { type: 'favorite'; item: Book }
    | { type: 'reservation'; item: Book; reservation: BookReservation }
    | { type: 'event'; item: LibraryEvent }
    | { type: 'logout' }
    | null
  >(null);

  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback(
    (text: string, tone: 'success' | 'warning' = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, text, tone }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4000);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    let cancelled = false;
    loadPortalXmlData()
      .then((loaded) => {
        if (!cancelled) {
          setData(loaded);
          setLoadError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoadError(
            err instanceof Error ? err.message : 'Ошибка загрузки XML-данных'
          );
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LS_LANG_KEY, lang);
    } catch {
      // Ignore storage errors
    }
    const pageTitle =
      lang === 'be'
        ? 'МінскЛіб – Гарадская бібліятэчная сетка'
        : 'МинскЛиб – Городская библиотечная сеть';
    syncDocumentLangAndTitleWithJquery(lang, pageTitle);
  }, [lang]);

  useEffect(() => {
    return bindScrollTrackerWithJquery();
  }, []);

  useEffect(() => {
    if (!user || !data || user.reservedBooks.length === 0) return;
    const { active, expired } = filterValidReservations(user.reservedBooks);
    if (expired.length === 0) return;

    const updated: UserProfile = { ...user, reservedBooks: active };
    setUser(updated);
    const users = readStoredUsers();
    const nextUsers = users.map((u) => (u.id === updated.id ? updated : u));
    saveUserList(nextUsers);

    const expiredTitles = expired
      .map((res) => {
        const b = data.books.find((item) => item.id === res.bookId);
        return b ? `«${getText(b.title, lang)}»` : '';
      })
      .filter(Boolean);

    const msg =
      expiredTitles.length === 1
        ? lang === 'be'
          ? `Тэрмін браніравання кнігі ${expiredTitles[0]} скончыўся, бронь знята`
          : `Срок бронирования книги ${expiredTitles[0]} истёк, бронь снята`
        : lang === 'be'
        ? 'Тэрмін браніравання некаторых кніг скончыўся, бронь знята'
        : 'Срок бронирования некоторых книг истёк, бронь снята';
    addToast(msg, 'warning');
  }, [user, data, lang, addToast]);

  const handleChangeLang = (nextLang: Language) => {
    if (nextLang === lang) return;
    setLang(nextLang);
    addToast(
      nextLang === 'be'
        ? 'Мова інтэрфейсу зменена на беларускую'
        : 'Язык интерфейса переключён на русский'
    );
  };

  const handleNavigate = (page: PageId) => {
    setCurrentPage(page);
    scrollPageToTopWithJquery(360);
  };

  const triggerAccountWelcome = () => {
    setAccountJustLoggedIn(true);
    window.setTimeout(() => setAccountJustLoggedIn(false), 1200);
  };

  const updateCurrentUser = (updater: (u: UserProfile) => UserProfile) => {
    if (!user) return;
    const updated = updater(user);
    setUser(updated);
    const users = readStoredUsers();
    const nextUsers = users.some((u) => u.id === updated.id)
      ? users.map((u) => (u.id === updated.id ? updated : u))
      : [...users, updated];
    saveUserList(nextUsers);
  };

  const handleRegister = (payload: RegisterPayload) => {
    const users = readStoredUsers();
    if (users.some((u) => u.email.toLowerCase() === payload.email.toLowerCase())) {
      setAuthError(
        lang === 'be'
          ? 'Чытач з такім e-mail ужо зарэгістраваны'
          : 'Читатель с таким e-mail уже зарегистрирован'
      );
      return;
    }

    const fullName = formatFullName(payload);
    const newUser: UserProfile = {
      id: `reader-${Date.now()}`,
      lastName: payload.lastName,
      firstName: payload.firstName,
      patronymic: payload.patronymic,
      fullName,
      email: payload.email,
      cardNumber: `МБ-${String(10420 + users.length + 1)}`,
      passwordHash: hashPasswordSimple(payload.password),
      favoriteBookIds: [],
      reservedBooks: [],
      registeredEventIds: [],
    };
    saveUserList([...users, newUser]);
    try {
      localStorage.setItem(LS_SESSION_KEY, newUser.id);
    } catch {
      // Ignore
    }
    setUser(newUser);
    setAuthError(null);
    setAuthModalMode(null);
    triggerAccountWelcome();
    const welcomeName = getDisplayFirstName(newUser);
    addToast(
      lang === 'be'
        ? `Сардэчна запрашаем, ${welcomeName}! Аформлены білет ${newUser.cardNumber}`
        : `Добро пожаловать, ${welcomeName}! Оформлен билет ${newUser.cardNumber}`
    );
  };

  const handleLogin = (email: string, password: string) => {
    const users = readStoredUsers();
    const found = users.find(
      (u) =>
        u.email.toLowerCase() === email.toLowerCase() &&
        u.passwordHash === hashPasswordSimple(password)
    );
    if (!found) {
      setAuthError(
        lang === 'be'
          ? 'Няправільны e-mail або пароль'
          : 'Неверный e-mail или пароль'
      );
      return;
    }
    try {
      localStorage.setItem(LS_SESSION_KEY, found.id);
    } catch {
      // Ignore
    }
    setUser(found);
    setAuthError(null);
    setAuthModalMode(null);
    triggerAccountWelcome();
    const loginName = getDisplayFirstName(found);
    addToast(
      lang === 'be'
        ? `Вітаем, ${loginName}!`
        : `Вы вошли как ${loginName}`
    );
  };

  const handleLogout = () => {
    try {
      localStorage.removeItem(LS_SESSION_KEY);
    } catch {
      // Ignore
    }
    setUser(null);
    if (currentPage === 'profile') {
      setCurrentPage('home');
    }
    addToast(lang === 'be' ? 'Вы выйшлі з акаўнта' : 'Вы вышли из аккаунта', 'warning');
  };

  const executeToggleFavoriteBook = (bookId: string) => {
    if (!user) return;
    const exists = user.favoriteBookIds.includes(bookId);
    updateCurrentUser((u) => ({
      ...u,
      favoriteBookIds: exists
        ? u.favoriteBookIds.filter((id) => id !== bookId)
        : [...u.favoriteBookIds, bookId],
    }));
    addToast(
      exists
        ? lang === 'be'
          ? 'Кніга выдалена з абранага'
          : 'Книга удалена из избранного'
        : lang === 'be'
        ? 'Кніга дададзена ў абранае'
        : 'Книга добавлена в избранное',
      exists ? 'warning' : 'success'
    );
  };

  const handleToggleFavoriteBook = (bookId: string) => {
    if (!user) {
      setAuthError(null);
      setAuthModalMode('login');
      addToast(
        lang === 'be'
          ? 'Увайдзіце, каб дадаваць кнігі ў абранае'
          : 'Войдите, чтобы добавлять книги в избранное',
        'warning'
      );
      return;
    }
    const exists = user.favoriteBookIds.includes(bookId);
    if (exists) {
      const targetBook = data?.books.find((b) => b.id === bookId);
      if (targetBook) {
        setPendingConfirm({ type: 'favorite', item: targetBook });
        return;
      }
    }
    executeToggleFavoriteBook(bookId);
  };

  const handleReserveBook = (
    bookId: string,
    branchId: string,
    callNumber: string
  ) => {
    if (!user) return;
    const dates = formatPickupDeadline(lang);
    const nextReservation: BookReservation = {
      bookId,
      branchId,
      callNumber,
      reservedAt: dates.reservedAt,
      pickupUntil: dates.pickupUntil,
      pickupUntilIso: dates.pickupUntilIso,
    };
    updateCurrentUser((u) => ({
      ...u,
      reservedBooks: [
        ...u.reservedBooks.filter((r) => r.bookId !== bookId),
        nextReservation,
      ],
    }));
    addToast(
      lang === 'be'
        ? `Кніга забраніравана да ${dates.pickupUntil}`
        : `Книга забронирована. Срок получения: до ${dates.pickupUntil}`,
      'success'
    );
  };

  const handleCancelBookReservation = (bookId: string) => {
    if (!user) return;
    updateCurrentUser((u) => ({
      ...u,
      reservedBooks: u.reservedBooks.filter((r) => r.bookId !== bookId),
    }));
    addToast(
      lang === 'be' ? 'Бронь кнігі адменена' : 'Бронь книги отменена',
      'warning'
    );
  };

  const handleToggleEventRegistration = (eventId: string) => {
    if (!user) return;
    const exists = user.registeredEventIds.includes(eventId);
    updateCurrentUser((u) => ({
      ...u,
      registeredEventIds: exists
        ? u.registeredEventIds.filter((id) => id !== eventId)
        : [...u.registeredEventIds, eventId],
    }));
    addToast(
      exists
        ? lang === 'be'
          ? 'Запіс на мерапрыемства адменены'
          : 'Запись на мероприятие отменена'
        : lang === 'be'
        ? 'Вы паспяхова запісаліся на мерапрыемства'
        : 'Вы успешно записались на мероприятие',
      exists ? 'warning' : 'success'
    );
  };

  const handleUpdateProfile = (payload: ProfileUpdatePayload) => {
    updateCurrentUser((u) => ({
      ...u,
      lastName: payload.lastName,
      firstName: payload.firstName,
      patronymic: payload.patronymic,
      fullName: formatFullName(payload),
      email: payload.email,
    }));
    addToast(
      lang === 'be'
        ? 'Даныя профілю паспяхова абноўлены'
        : 'Данные профиля успешно обновлены'
    );
  };

  const handleUpdateAvatar = (dataUrl: string | undefined) => {
    updateCurrentUser((u) => ({
      ...u,
      avatarDataUrl: dataUrl,
    }));
    addToast(
      dataUrl
        ? lang === 'be'
          ? 'Аватар чытача абноўлены'
          : 'Фотография профиля обновлена'
        : lang === 'be'
        ? 'Аватар скінуты'
        : 'Фотография профиля удалена',
      dataUrl ? 'success' : 'warning'
    );
  };

  if (loadError) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-6">
        <div className="max-w-md rounded-lg border border-border-warm bg-surface p-8 text-center space-y-4">
          <h1 className="font-display text-xl font-bold text-ink">
            {lang === 'be' ? 'Памылка загрузкі даных' : 'Ошибка загрузки данных'}
          </h1>
          <p className="text-sm text-muted">{loadError}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="h-10 px-5 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover transition-colors"
          >
            {lang === 'be' ? 'Абнавіць старонку' : 'Обновить страницу'}
          </button>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="font-display text-xl font-bold text-ink">
            {lang === 'be' ? 'МінскЛіб' : 'МинскЛиб'}
          </div>
          <p className="text-sm text-muted">
            {lang === 'be'
              ? 'Загрузка каталога і даных бібліятэк...'
              : 'Загрузка каталога и данных библиотек...'}
          </p>
        </div>
      </div>
    );
  }

  const reservedBookIds = user?.reservedBooks.map((r) => r.bookId) ?? [];

  return (
    <div className="min-h-screen flex flex-col bg-surface text-ink">
      <Header
        currentPage={currentPage}
        lang={lang}
        dict={data.i18n}
        user={user}
        accountJustLoggedIn={accountJustLoggedIn}
        onNavigate={handleNavigate}
        onChangeLang={handleChangeLang}
        onOpenLogin={() => {
          setAuthError(null);
          setAuthModalMode('login');
        }}
        onOpenRegister={() => {
          setAuthError(null);
          setAuthModalMode('register');
        }}
      />

      <main className="flex-1">
        {currentPage === 'home' && (
          <HomePage
            lang={lang}
            dict={data.i18n}
            branches={data.branches}
            events={data.events}
            news={data.news}
            books={data.books}
            favoriteBookIds={user?.favoriteBookIds ?? []}
            reservedBookIds={reservedBookIds}
            registeredEventIds={user?.registeredEventIds ?? []}
            onNavigate={handleNavigate}
            onOpenEvent={setActiveEvent}
            onOpenNews={setActiveNews}
            onOpenBook={setActiveBook}
            onToggleFavoriteBook={handleToggleFavoriteBook}
          />
        )}

        {currentPage === 'central' && (
          <CentralLibraryPage
            lang={lang}
            dict={data.i18n}
            branches={data.branches}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'branches' && (
          <BranchesPage
            lang={lang}
            dict={data.i18n}
            branches={data.branches}
            onNavigate={handleNavigate}
            onShowBranchOnMap={setActiveMapBranch}
          />
        )}

        {currentPage === 'events' && (
          <EventsPage
            lang={lang}
            dict={data.i18n}
            events={data.events}
            branches={data.branches}
            registeredEventIds={user?.registeredEventIds ?? []}
            onNavigate={handleNavigate}
            onOpenEvent={setActiveEvent}
          />
        )}

        {currentPage === 'news' && (
          <NewsPage
            lang={lang}
            dict={data.i18n}
            news={data.news}
            onNavigate={handleNavigate}
            onOpenNews={setActiveNews}
          />
        )}

        {currentPage === 'services' && (
          <ServicesPage
            lang={lang}
            dict={data.i18n}
            services={data.services}
            onNavigate={handleNavigate}
          />
        )}

        {currentPage === 'books' && (
          <BooksPage
            lang={lang}
            dict={data.i18n}
            books={data.books}
            favoriteBookIds={user?.favoriteBookIds ?? []}
            reservedBookIds={reservedBookIds}
            onNavigate={handleNavigate}
            onOpenBook={setActiveBook}
            onToggleFavoriteBook={handleToggleFavoriteBook}
          />
        )}

        {currentPage === 'contacts' && (
          <ContactsPage
            lang={lang}
            dict={data.i18n}
            branches={data.branches}
            user={user}
            onNavigate={handleNavigate}
            onNotify={addToast}
          />
        )}

        {currentPage === 'profile' && (
          <ProfilePage
            lang={lang}
            dict={data.i18n}
            user={user}
            books={data.books}
            events={data.events}
            branches={data.branches}
            onNavigate={handleNavigate}
            onOpenLogin={() => {
              setAuthError(null);
              setAuthModalMode('login');
            }}
            onLogout={() => setPendingConfirm({ type: 'logout' })}
            onRequestRemoveFavoriteBook={(book) =>
              setPendingConfirm({ type: 'favorite', item: book })
            }
            onRequestCancelReservation={(book, reservation) =>
              setPendingConfirm({ type: 'reservation', item: book, reservation })
            }
            onRequestCancelEvent={(ev) =>
              setPendingConfirm({ type: 'event', item: ev })
            }
            onUpdateProfile={handleUpdateProfile}
            onUpdateAvatar={handleUpdateAvatar}
            onOpenBook={setActiveBook}
            onOpenEvent={setActiveEvent}
            onNotify={addToast}
          />
        )}
      </main>

      <Footer lang={lang} dict={data.i18n} onNavigate={handleNavigate} />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />

      {/* Modals */}
      {activeEvent && (
        <EventModal
          event={activeEvent}
          branches={data.branches}
          lang={lang}
          dict={data.i18n}
          user={user}
          onClose={() => setActiveEvent(null)}
          onRegisterEvent={handleToggleEventRegistration}
          onRequestCancelEvent={(ev) =>
            setPendingConfirm({ type: 'event', item: ev })
          }
          onRequireAuth={() => {
            setActiveEvent(null);
            setAuthError(null);
            setAuthModalMode('login');
          }}
        />
      )}

      {activeNews && (
        <NewsModal
          newsItem={activeNews}
          lang={lang}
          onClose={() => setActiveNews(null)}
        />
      )}

      {activeBook && (
        <BookModal
          book={activeBook}
          branches={data.branches}
          lang={lang}
          dict={data.i18n}
          user={user}
          onClose={() => setActiveBook(null)}
          onToggleFavorite={handleToggleFavoriteBook}
          onReserveBook={handleReserveBook}
          onRequestCancelReservation={(book, reservation) =>
            setPendingConfirm({ type: 'reservation', item: book, reservation })
          }
          onRequireAuth={() => {
            setActiveBook(null);
            setAuthError(null);
            setAuthModalMode('login');
          }}
        />
      )}

      {activeMapBranch && (
        <BranchMapModal
          branch={activeMapBranch}
          branches={data.branches}
          lang={lang}
          onClose={() => setActiveMapBranch(null)}
        />
      )}

      {authModalMode && (
        <AuthModal
          mode={authModalMode}
          lang={lang}
          dict={data.i18n}
          authError={authError}
          onClearAuthError={() => setAuthError(null)}
          onSwitchMode={(m) => {
            setAuthError(null);
            setAuthModalMode(m);
          }}
          onClose={() => {
            setAuthError(null);
            setAuthModalMode(null);
          }}
          onLogin={handleLogin}
          onRegister={handleRegister}
        />
      )}

      {pendingConfirm && (
        <ConfirmModal
          title={
            pendingConfirm.type === 'favorite'
              ? lang === 'be'
                ? 'Выдаліць кнігу з абранага?'
                : 'Удалить книгу из избранного?'
              : pendingConfirm.type === 'reservation'
              ? lang === 'be'
                ? 'Адмяніць бронь кнігі?'
                : 'Отменить бронь книги?'
              : pendingConfirm.type === 'logout'
              ? lang === 'be'
                ? 'Выйсці з акаўнта?'
                : 'Выйти из аккаунта?'
              : lang === 'be'
              ? 'Адмяніць запіс на мерапрыемства?'
              : 'Отменить запись на мероприятие?'
          }
          message={
            pendingConfirm.type === 'favorite'
              ? lang === 'be'
                ? `Вы сапраўды хочаце прыбраць выданне «${getText(pendingConfirm.item.title, lang)}» з абранага?`
                : `Вы действительно хотите убрать издание «${getText(pendingConfirm.item.title, lang)}» из избранного?`
              : pendingConfirm.type === 'reservation'
              ? lang === 'be'
                ? `Вы сапраўды хочаце адмяніць бронь на кнігу «${getText(pendingConfirm.item.title, lang)}»?`
                : `Вы действительно хотите отменить бронь на книгу «${getText(pendingConfirm.item.title, lang)}»?`
              : pendingConfirm.type === 'logout'
              ? lang === 'be'
                ? 'Вы сапраўды хочаце выйсці з асабістага кабінета?'
                : 'Вы действительно хотите выйти из личного кабинета?'
              : lang === 'be'
              ? `Вы сапраўды хочаце адмяніць запіс на мерапрыемства «${getText(pendingConfirm.item.title, lang)}»?`
              : `Вы действительно хотите отменить запись на мероприятие «${getText(pendingConfirm.item.title, lang)}»?`
          }
          confirmLabel={
            pendingConfirm.type === 'favorite'
              ? lang === 'be'
                ? 'Выдаліць'
                : 'Удалить'
              : pendingConfirm.type === 'reservation'
              ? lang === 'be'
                ? 'Адмяніць бронь'
                : 'Отменить бронь'
              : pendingConfirm.type === 'logout'
              ? lang === 'be'
                ? 'Выйсці'
                : 'Выйти'
              : lang === 'be'
              ? 'Адмяніць запіс'
              : 'Отменить запись'
          }
          cancelLabel={
            pendingConfirm.type === 'logout'
              ? lang === 'be'
                ? 'Застацца'
                : 'Остаться'
              : lang === 'be'
              ? 'Пакінуць'
              : 'Оставить'
          }
          onClose={() => setPendingConfirm(null)}
          onConfirm={() => {
            if (pendingConfirm.type === 'favorite') {
              executeToggleFavoriteBook(pendingConfirm.item.id);
            } else if (pendingConfirm.type === 'reservation') {
              handleCancelBookReservation(pendingConfirm.item.id);
            } else if (pendingConfirm.type === 'logout') {
              handleLogout();
            } else {
              handleToggleEventRegistration(pendingConfirm.item.id);
            }
            setPendingConfirm(null);
          }}
        />
      )}
    </div>
  );
}
