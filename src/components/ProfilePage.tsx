import React, { useState } from 'react';
import {
  AlertTriangle,
  BookMarked,
  CalendarCheck,
  CalendarDays,
  Clock,
  Heart,
  Mail,
  Ticket,
  User,
} from 'lucide-react';
import type {
  Book,
  BookReservation,
  Branch,
  Language,
  LibraryEvent,
  PageId,
  TranslationMap,
  UserProfile,
} from '../types/library';
import {
  formatFullName,
  getDisplayFirstName,
  getReservationDeadlineStatus,
  getText,
  t,
  validateProfileEditForm,
} from '../utils/filters';
import { BookCoverArtwork } from './BookCoverArtwork';
import { Breadcrumbs } from './Breadcrumbs';
import { SafeImage } from './SafeImage';

export interface ProfileUpdatePayload {
  lastName: string;
  firstName: string;
  patronymic: string;
  email: string;
}

interface ProfilePageProps {
  lang: Language;
  dict: TranslationMap;
  user: UserProfile | null;
  books: Book[];
  events: LibraryEvent[];
  branches: Branch[];
  onNavigate: (page: PageId) => void;
  onOpenLogin: () => void;
  onLogout: () => void;
  onRequestRemoveFavoriteBook: (book: Book) => void;
  onRequestCancelReservation: (book: Book, reservation: BookReservation) => void;
  onRequestCancelEvent: (event: LibraryEvent) => void;
  onUpdateProfile: (payload: ProfileUpdatePayload) => void;
  onUpdateAvatar: (dataUrl: string | undefined) => void;
  onOpenBook: (book: Book) => void;
  onOpenEvent: (event: LibraryEvent) => void;
  onNotify?: (text: string, tone?: 'success' | 'warning') => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  lang,
  dict,
  user,
  books,
  events,
  branches,
  onNavigate,
  onOpenLogin,
  onLogout,
  onRequestRemoveFavoriteBook,
  onRequestCancelReservation,
  onRequestCancelEvent,
  onUpdateProfile,
  onUpdateAvatar,
  onOpenBook,
  onOpenEvent,
  onNotify,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeListTab, setActiveListTab] = useState<
    'reservations' | 'events' | 'favorites'
  >('reservations');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [patronymic, setPatronymic] = useState(user?.patronymic ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!user) {
    return (
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 py-10 space-y-6">
        <Breadcrumbs
          lang={lang}
          dict={dict}
          onNavigate={onNavigate}
          items={[{ label: t(dict, 'btnProfile', lang) }]}
        />
        <div className="max-w-md mx-auto rounded-lg border border-border-warm bg-paper p-8 text-center space-y-4">
          <User className="h-10 w-10 text-ochre mx-auto" aria-hidden="true" />
          <h1 className="font-display text-2xl font-bold text-ink">
            {t(dict, 'btnProfile', lang)}
          </h1>
          <p className="text-sm text-muted">
            {lang === 'be'
              ? 'Увайдзіце або зарэгіструйцеся, каб праглядаць абраныя, забраніраваныя кнігі і запісы на мерапрыемствы.'
              : 'Войдите или зарегистрируйтесь, чтобы управлять избранными и забронированными книгами и записями на мероприятия.'}
          </p>
          <button
            type="button"
            onClick={onOpenLogin}
            className="h-10 px-6 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
          >
            {t(dict, 'btnLogin', lang)}
          </button>
        </div>
      </div>
    );
  }

  const favoriteBooks = books.filter((b) => user.favoriteBookIds.includes(b.id));
  const reservedBookEntries = user.reservedBooks
    .map((res) => ({
      reservation: res,
      book: books.find((b) => b.id === res.bookId),
    }))
    .filter((entry): entry is { reservation: BookReservation; book: Book } =>
      Boolean(entry.book)
    );
  const registeredEvents = events.filter((e) =>
    user.registeredEventIds.includes(e.id)
  );

  const getBranchName = (id: string) => {
    const found = branches.find((b) => b.id === id);
    return found ? getText(found.name, lang) : '';
  };

  const displayFirstName = getDisplayFirstName(user);
  const fullName =
    formatFullName({
      lastName: user.lastName,
      firstName: user.firstName,
      patronymic: user.patronymic,
    }) ||
    user.fullName ||
    displayFirstName;
  const initials =
    `${user.lastName?.[0] ?? ''}${displayFirstName?.[0] ?? ''}`.toUpperCase() || 'Ч';

  const startEditing = () => {
    setLastName(user.lastName);
    setFirstName(user.firstName);
    setPatronymic(user.patronymic);
    setEmail(user.email);
    setErrors({});
    setIsEditing(true);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateProfileEditForm(
      { lastName, firstName, patronymic, email },
      lang
    );
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    onUpdateProfile({
      lastName: lastName.trim(),
      firstName: firstName.trim(),
      patronymic: patronymic.trim(),
      email: email.trim(),
    });
    setIsEditing(false);
  };

  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify?.(
        lang === 'be'
          ? 'Выберыце выяву ў фармаце JPG, PNG або WebP'
          : 'Выберите изображение в формате JPG, PNG или WebP',
        'warning'
      );
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      onNotify?.(
        lang === 'be'
          ? 'Памер фота не павінен перавышаць 2 МБ'
          : 'Размер фото не должен превышать 2 МБ',
        'warning'
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateAvatar(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 py-7 sm:py-9 space-y-7">
      <div className="space-y-5">
        <Breadcrumbs
          lang={lang}
          dict={dict}
          onNavigate={onNavigate}
          items={[{ label: t(dict, 'btnProfile', lang) }]}
        />

        {/* User Header Block without green pass card; inline Ticket number included cleanly */}
        <section
          aria-label={t(dict, 'btnProfile', lang)}
          className="space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5 min-w-0">
              {/* Avatar */}
              <div className="flex flex-col items-start sm:items-center gap-2 shrink-0">
                <div className="h-20 w-20 rounded-full overflow-hidden border-2 border-ochre bg-paper text-ink flex items-center justify-center font-display text-2xl font-bold shadow-xs">
                  {user.avatarDataUrl ? (
                    <img
                      src={user.avatarDataUrl}
                      alt={fullName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{initials}</span>
                  )}
                </div>
                <div className="flex items-center gap-2.5 text-xs">
                  <label className="cursor-pointer font-medium text-ink underline underline-offset-4 decoration-ochre hover:text-ochre transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarFileChange}
                      className="sr-only"
                    />
                    {lang === 'be' ? 'Загрузіць фота' : 'Загрузить фото'}
                  </label>
                  {user.avatarDataUrl && (
                    <button
                      type="button"
                      onClick={() => onUpdateAvatar(undefined)}
                      className="text-muted hover:text-danger font-medium transition-colors"
                    >
                      {lang === 'be' ? 'Скінуць' : 'Сбросить'}
                    </button>
                  )}
                </div>
              </div>

              {/* Reader Details with Full ФИО, E-mail, and Ticket Number */}
              <div className="space-y-2 min-w-0">
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-ink leading-tight">
                  {fullName}
                </h1>
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink">
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <Mail className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                    <span>{user.email}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-muted">
                    <Ticket className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">
                      {lang === 'be' ? 'Адзіны чытацкі білет' : 'Единый читательский билет'}: № {user.cardNumber}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0 self-start md:self-center">
              {!isEditing && (
                <button
                  type="button"
                  onClick={startEditing}
                  className="h-9 px-4 rounded-md border border-border-warm bg-surface text-sm font-semibold text-ink hover:border-ochre hover:text-ochre inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {lang === 'be' ? 'Рэдагаваць профіль' : 'Редактировать профиль'}
                </button>
              )}
              <button
                type="button"
                onClick={onLogout}
                className="h-9 px-4 rounded-md border border-danger/35 bg-surface text-sm font-semibold text-danger hover:bg-danger hover:text-white inline-flex items-center justify-center transition-colors whitespace-nowrap"
              >
                {t(dict, 'btnLogout', lang, 'Выйти')}
              </button>
            </div>
          </div>

          {/* Inline Profile Edit Form: Фамилия -> Имя -> Отчество -> E-mail */}
          {isEditing && (
            <form
              onSubmit={handleSaveProfile}
              noValidate
              className="rounded-lg border border-border-warm bg-paper p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
            >
              <div>
                <label
                  htmlFor="profile-lastname"
                  className="block text-xs font-semibold text-ink mb-1"
                >
                  {t(dict, 'fieldLastName', lang, 'Фамилия')}
                </label>
                <input
                  id="profile-lastname"
                  name="lastName"
                  autoComplete="family-name"
                  type="text"
                  value={lastName}
                  onChange={(e) => {
                    setLastName(e.target.value);
                    if (errors.lastName) {
                      setErrors((prev) => ({ ...prev, lastName: '' }));
                    }
                  }}
                  aria-invalid={Boolean(errors.lastName)}
                  className={`w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink focus:border-ochre ${
                    errors.lastName ? 'border-danger' : 'border-border-warm'
                  }`}
                />
                {errors.lastName && (
                  <p className="mt-1 text-xs text-danger">{errors.lastName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-firstname"
                  className="block text-xs font-semibold text-ink mb-1"
                >
                  {t(dict, 'fieldFirstName', lang, 'Имя')}
                </label>
                <input
                  id="profile-firstname"
                  name="firstName"
                  autoComplete="given-name"
                  type="text"
                  value={firstName}
                  onChange={(e) => {
                    setFirstName(e.target.value);
                    if (errors.firstName) {
                      setErrors((prev) => ({ ...prev, firstName: '' }));
                    }
                  }}
                  aria-invalid={Boolean(errors.firstName)}
                  className={`w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink focus:border-ochre ${
                    errors.firstName ? 'border-danger' : 'border-border-warm'
                  }`}
                />
                {errors.firstName && (
                  <p className="mt-1 text-xs text-danger">{errors.firstName}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-patronymic"
                  className="block text-xs font-semibold text-ink mb-1"
                >
                  {t(dict, 'fieldPatronymic', lang, 'Отчество')}
                </label>
                <input
                  id="profile-patronymic"
                  name="patronymic"
                  autoComplete="additional-name"
                  type="text"
                  value={patronymic}
                  onChange={(e) => {
                    setPatronymic(e.target.value);
                    if (errors.patronymic) {
                      setErrors((prev) => ({ ...prev, patronymic: '' }));
                    }
                  }}
                  aria-invalid={Boolean(errors.patronymic)}
                  className={`w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink focus:border-ochre ${
                    errors.patronymic ? 'border-danger' : 'border-border-warm'
                  }`}
                />
                {errors.patronymic && (
                  <p className="mt-1 text-xs text-danger">{errors.patronymic}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-email"
                  className="block text-xs font-semibold text-ink mb-1"
                >
                  {t(dict, 'fieldEmail', lang)}
                </label>
                <input
                  id="profile-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) {
                      setErrors((prev) => ({ ...prev, email: '' }));
                    }
                  }}
                  aria-invalid={Boolean(errors.email)}
                  className={`w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink focus:border-ochre ${
                    errors.email ? 'border-danger' : 'border-border-warm'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs text-danger">{errors.email}</p>
                )}
              </div>

              <div className="sm:col-span-2 lg:col-span-4 flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  className="h-10 px-5 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {lang === 'be' ? 'Захаваць змены' : 'Сохранить изменения'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="h-10 px-4 rounded-md border border-border-warm bg-surface text-sm font-semibold text-ink hover:border-ochre hover:text-ochre inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {lang === 'be' ? 'Адмена' : 'Отмена'}
                </button>
              </div>
            </form>
          )}
        </section>
      </div>

      {/* Clean Tabbed Reader Commitments & Favorites */}
      <section className="space-y-5">
        <div
          role="tablist"
          aria-label={lang === 'be' ? 'Раздзелы кабінета' : 'Разделы кабинета'}
          className="flex flex-wrap items-center gap-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeListTab === 'reservations'}
            onClick={() => setActiveListTab('reservations')}
            className={`inline-flex items-center gap-2 pb-1 text-sm sm:text-base transition-colors whitespace-nowrap ${
              activeListTab === 'reservations'
                ? 'text-ink font-medium'
                : 'text-muted hover:text-ochre font-normal'
            }`}
          >
            <BookMarked className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
            <span
              className={
                activeListTab === 'reservations'
                  ? 'underline underline-offset-8 decoration-ochre decoration-[1.5px]'
                  : ''
              }
            >
              {lang === 'be' ? 'Забраніраваныя кнігі' : 'Забронированные книги'}
            </span>
            <span className="text-xs text-muted tabular-nums">({reservedBookEntries.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeListTab === 'events'}
            onClick={() => setActiveListTab('events')}
            className={`inline-flex items-center gap-2 pb-1 text-sm sm:text-base transition-colors whitespace-nowrap ${
              activeListTab === 'events'
                ? 'text-ink font-medium'
                : 'text-muted hover:text-ochre font-normal'
            }`}
          >
            <CalendarCheck className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
            <span
              className={
                activeListTab === 'events'
                  ? 'underline underline-offset-8 decoration-ochre decoration-[1.5px]'
                  : ''
              }
            >
              {lang === 'be' ? 'Запісы на мерапрыемствы' : 'Записи на мероприятия'}
            </span>
            <span className="text-xs text-muted tabular-nums">({registeredEvents.length})</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeListTab === 'favorites'}
            onClick={() => setActiveListTab('favorites')}
            className={`inline-flex items-center gap-2 pb-1 text-sm sm:text-base transition-colors whitespace-nowrap ${
              activeListTab === 'favorites'
                ? 'text-ink font-medium'
                : 'text-muted hover:text-ochre font-normal'
            }`}
          >
            <Heart className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
            <span
              className={
                activeListTab === 'favorites'
                  ? 'underline underline-offset-8 decoration-ochre decoration-[1.5px]'
                  : ''
              }
            >
              {lang === 'be' ? 'Абраныя кнігі' : 'Избранные книги'}
            </span>
            <span className="text-xs text-muted tabular-nums">({favoriteBooks.length})</span>
          </button>
        </div>

        {/* Tab 1: Book Reservations */}
        {activeListTab === 'reservations' && (
          <div id="profile-reservations">
            {reservedBookEntries.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-muted">
                  {lang === 'be'
                    ? 'У вас пакуль няма актыўных браніраванняў.'
                    : 'У вас пока нет активных бронирований.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('books')}
                  className="h-10 px-5 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {t(dict, 'secBooksAll', lang)}
                </button>
              </div>
            ) : (
              <ul className="space-y-3">
                {reservedBookEntries.map(({ book, reservation }) => {
                  const deadlineStatus = getReservationDeadlineStatus(reservation);
                  return (
                    <li
                      key={book.id}
                      className="rounded-lg border border-border-warm bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start sm:items-center gap-4 min-w-0">
                        <BookCoverArtwork
                          book={book}
                          lang={lang}
                          mini
                          className="w-12 h-16 rounded-md border border-border-warm shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <button
                            type="button"
                            onClick={() => onOpenBook(book)}
                            className="font-display text-base font-bold text-ink hover:text-ochre text-left block transition-colors"
                          >
                            {getText(book.title, lang)}
                          </button>
                          <p className="text-xs sm:text-sm text-ink">
                            {getBranchName(reservation.branchId)}
                          </p>
                          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted tabular-nums">
                            <span>
                              {lang === 'be' ? 'Шыфр' : 'Шифр'}: {reservation.callNumber}
                            </span>
                            <span
                              className={
                                deadlineStatus.isExpiringSoon
                                  ? 'font-semibold text-danger'
                                  : 'font-medium text-ink'
                              }
                            >
                              {lang === 'be'
                                ? `Забраць да ${reservation.pickupUntil}`
                                : `Получить до ${reservation.pickupUntil}`}
                            </span>
                          </div>
                          {deadlineStatus.isExpiringSoon && (
                            <p className="inline-flex items-center gap-1.5 text-xs font-medium text-danger pt-0.5">
                              <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                              <span>
                                {deadlineStatus.daysRemaining === 0
                                  ? lang === 'be'
                                    ? 'Апошні дзень браніравання – паспейце забраць кнігу сёння'
                                    : 'Последний день бронирования – успейте забрать книгу сегодня'
                                  : lang === 'be'
                                  ? 'Тэрмін браніравання заканчваецца заўтра'
                                  : 'Срок бронирования истекает завтра'}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRequestCancelReservation(book, reservation)}
                        className="h-9 px-4 rounded-md border border-danger/35 bg-surface text-xs font-semibold text-danger hover:bg-danger hover:text-white inline-flex items-center justify-center transition-colors shrink-0 self-start sm:self-center whitespace-nowrap"
                      >
                        {lang === 'be' ? 'Адмяніць' : 'Отменить'}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* Tab 2: Registered Events */}
        {activeListTab === 'events' && (
          <div id="profile-events">
            {registeredEvents.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-muted">
                  {lang === 'be'
                    ? 'Вы пакуль не запісаліся ні на адно мерапрыемства.'
                    : 'Вы пока не записались ни на одно мероприятие.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('events')}
                  className="h-10 px-5 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {t(dict, 'secAfishaAll', lang)}
                </button>
              </div>
            ) : (
              <ul className="space-y-3">
                {registeredEvents.map((ev) => (
                  <li
                    key={ev.id}
                    className="rounded-lg border border-border-warm bg-surface p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-start sm:items-center gap-4 min-w-0">
                      <div className="w-16 h-12 rounded-md border border-border-warm bg-sand overflow-hidden shrink-0">
                        <SafeImage
                          src={ev.image}
                          alt={getText(ev.title, lang)}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="min-w-0 space-y-1">
                        <button
                          type="button"
                          onClick={() => onOpenEvent(ev)}
                          className="font-display text-base font-bold text-ink hover:text-ochre text-left block transition-colors"
                        >
                          {getText(ev.title, lang)}
                        </button>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm text-ink">
                          <span className="inline-flex items-center gap-1.5 font-medium">
                            <CalendarDays className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                            <span>{getText(ev.dateLabel, lang)}</span>
                          </span>
                          <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                            <Clock className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                            <span>{ev.time}</span>
                          </span>
                        </div>
                        <p className="text-xs sm:text-sm text-muted">
                          {getBranchName(ev.branchId)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRequestCancelEvent(ev)}
                      className="h-9 px-4 rounded-md border border-danger/35 bg-surface text-xs font-semibold text-danger hover:bg-danger hover:text-white inline-flex items-center justify-center transition-colors shrink-0 self-start sm:self-center whitespace-nowrap"
                    >
                      {lang === 'be' ? 'Адмяніць' : 'Отменить'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Tab 3: Favorite Books */}
        {activeListTab === 'favorites' && (
          <div id="profile-favorites">
            {favoriteBooks.length === 0 ? (
              <div className="py-10 text-center space-y-3">
                <p className="text-sm text-muted">
                  {lang === 'be'
                    ? 'Вы пакуль не дадалі кнігі ў абранае.'
                    : 'Вы пока не добавили книги в избранное.'}
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('books')}
                  className="h-10 px-5 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {t(dict, 'secBooksAll', lang)}
                </button>
              </div>
            ) : (
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {favoriteBooks.map((book) => (
                  <li
                    key={book.id}
                    className="rounded-lg border border-border-warm bg-surface p-4 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <BookCoverArtwork
                        book={book}
                        lang={lang}
                        mini
                        className="w-12 h-16 rounded-md border border-border-warm shrink-0"
                      />
                      <div className="min-w-0 space-y-0.5">
                        <button
                          type="button"
                          onClick={() => onOpenBook(book)}
                          className="font-display text-sm font-bold text-ink hover:text-ochre text-left block transition-colors"
                        >
                          {getText(book.title, lang)}
                        </button>
                        <p className="text-xs font-medium text-ink/85">
                          {getText(book.author, lang)}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRequestRemoveFavoriteBook(book)}
                      className="h-9 px-4 rounded-md border border-danger/35 bg-surface text-xs font-semibold text-danger hover:bg-danger hover:text-white inline-flex items-center justify-center transition-colors shrink-0 whitespace-nowrap"
                    >
                      {lang === 'be' ? 'Выдаліць' : 'Удалить'}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
};
