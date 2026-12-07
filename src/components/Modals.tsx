import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CalendarDays,
  Clock,
  Heart,
  MapPin,
  Phone,
  Train,
} from 'lucide-react';
import type {
  Book,
  BookReservation,
  Branch,
  Language,
  LibraryEvent,
  NewsItem,
  TranslationMap,
  UserProfile,
} from '../types/library';
import {
  formatBranchAddressAfterCity,
  formatBranchPhones,
  formatDateRu,
  getText,
  t,
  validateLoginForm,
  validateRegistrationForm,
} from '../utils/filters';
import { BookCoverArtwork } from './BookCoverArtwork';
import { SafeImage } from './SafeImage';
import { YandexMapWidget } from './YandexMapWidget';

interface ModalWrapperProps {
  title: string;
  onClose: () => void;
  maxWidthClass?: string;
  children: React.ReactNode;
}

const ModalWrapper: React.FC<ModalWrapperProps> = ({
  title,
  onClose,
  maxWidthClass = 'max-w-2xl',
  children,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 backdrop-blur-[2px] p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`relative w-full ${maxWidthClass} rounded-lg border border-border-warm bg-surface shadow-xl overflow-hidden my-auto max-h-[94vh] flex flex-col animate-dropdown`}
      >
        <div className="flex items-center justify-between gap-4 px-5 py-3.5 bg-paper shrink-0">
          <h2 className="font-display text-lg font-bold text-ink leading-snug">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть окно"
            className="h-9 w-9 flex items-center justify-center rounded-md text-2xl leading-none font-semibold text-muted hover:text-ink hover:bg-sand transition-colors shrink-0"
          >
            ×
          </button>
        </div>
        <div className="p-5 sm:p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

/* 1. Event Detail Modal */
interface EventModalProps {
  event: LibraryEvent;
  branches: Branch[];
  lang: Language;
  dict: TranslationMap;
  user: UserProfile | null;
  onClose: () => void;
  onRegisterEvent: (eventId: string) => void;
  onRequestCancelEvent: (event: LibraryEvent) => void;
  onRequireAuth: () => void;
}

export const EventModal: React.FC<EventModalProps> = ({
  event,
  branches,
  lang,
  dict,
  user,
  onClose,
  onRegisterEvent,
  onRequestCancelEvent,
  onRequireAuth,
}) => {
  const branch = branches.find((b) => b.id === event.branchId);
  const isRegistered = Boolean(user?.registeredEventIds.includes(event.id));

  return (
    <ModalWrapper
      title={lang === 'be' ? 'Мерапрыемства' : 'Мероприятие'}
      onClose={onClose}
      maxWidthClass="max-w-4xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Right column: Larger, uncropped poster image */}
        <div className="md:col-span-6 md:order-2">
          <div className="relative rounded-lg overflow-hidden bg-sand/50 border border-border-warm flex items-center justify-center min-h-[240px]">
            <SafeImage
              src={event.image}
              alt={getText(event.title, lang)}
              loading="eager"
              className="w-full max-h-[480px] object-contain"
            />
          </div>
        </div>

        {/* Left column: Title, open metadata, description, venue & registration */}
        <div className="md:col-span-6 md:order-1 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="text-muted">
                  {getText(event.category, lang)}
                </span>
                <span className="font-bold text-library tabular-nums">{event.age}</span>
              </div>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-ink leading-snug">
                {getText(event.title, lang)}
              </h3>
            </div>

            <div className="space-y-1.5 text-sm text-ink">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <CalendarDays className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                  <span>{getText(event.dateLabel, lang)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 font-medium tabular-nums">
                  <Clock className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                  <span>{event.time}</span>
                </span>
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <h4 className="font-display text-sm font-bold text-ink">
                {lang === 'be' ? 'Апісанне' : 'Описание'}
              </h4>
              <p className="text-sm text-ink leading-relaxed">
                {getText(event.description, lang)}
              </p>
            </div>

            {branch && (
              <div className="pt-1 space-y-1.5 text-sm">
                <h4 className="font-display text-sm font-bold text-ink">
                  {lang === 'be' ? 'Месца правядзення' : 'Место проведения'}
                </h4>
                <div className="space-y-1.5 text-xs sm:text-sm">
                  <div className="font-medium text-ink flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{getText(branch.name, lang)}</span>
                  </div>
                  <p className="text-xs text-muted">
                    {formatBranchAddressAfterCity(
                      getText(branch.address, lang),
                      getText(branch.district, lang)
                    )}
                  </p>
                  <div className="space-y-1 text-xs text-muted">
                    <div className="flex items-start gap-2">
                      <Train className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{getText(branch.metro, lang)}</span>
                    </div>
                    <div className="flex items-start gap-2 tabular-nums">
                      <Phone className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
                      <div className="space-y-0.5">
                        {formatBranchPhones(branch.phone, lang).map((p, idx) => (
                          <div key={idx}>{p}</div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            {user ? (
              <button
                type="button"
                onClick={() =>
                  isRegistered
                    ? onRequestCancelEvent(event)
                    : onRegisterEvent(event.id)
                }
                className={`w-full sm:w-auto h-10 px-5 rounded-md text-sm font-semibold inline-flex items-center justify-center transition-colors whitespace-nowrap ${
                  isRegistered
                    ? 'border border-danger/35 text-danger bg-paper hover:bg-danger hover:text-white'
                    : 'bg-library text-white hover:bg-library-hover'
                }`}
              >
                {isRegistered
                  ? t(dict, 'btnEventRegistered', lang)
                  : t(dict, 'btnEventRegister', lang)}
              </button>
            ) : (
              <button
                type="button"
                onClick={onRequireAuth}
                className="w-full sm:w-auto h-10 px-5 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
              >
                {lang === 'be'
                  ? 'Увайсці, каб запісацца'
                  : 'Войти, чтобы записаться'}
              </button>
            )}
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
};

/* 2. News Detail Modal */
interface NewsModalProps {
  newsItem: NewsItem;
  lang: Language;
  onClose: () => void;
}

export const NewsModal: React.FC<NewsModalProps> = ({
  newsItem,
  lang,
  onClose,
}) => {
  return (
    <ModalWrapper
      title={lang === 'be' ? 'Навіна' : 'Новость'}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-6 relative aspect-[16/10] rounded-lg overflow-hidden bg-sand border border-border-warm">
            <SafeImage
              src={newsItem.image}
              alt={getText(newsItem.title, lang)}
              loading="eager"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="md:col-span-6 space-y-2.5">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
              <span className="inline-flex items-center gap-1.5 font-medium text-ink tabular-nums">
                <CalendarDays className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                <time dateTime={newsItem.date}>{formatDateRu(newsItem.date)}</time>
              </span>
              <span>{getText(newsItem.category, lang)}</span>
            </div>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-ink leading-snug">
              {getText(newsItem.title, lang)}
            </h3>
          </div>
        </div>

        <p className="text-sm sm:text-base text-ink leading-relaxed whitespace-pre-line">
          {getText(newsItem.content, lang)}
        </p>
      </div>
    </ModalWrapper>
  );
};

/* 3. Book Detail Modal (Separate Favorite Heart & Branch Reservation) */
interface BookModalProps {
  book: Book;
  branches: Branch[];
  lang: Language;
  dict: TranslationMap;
  user: UserProfile | null;
  onClose: () => void;
  onToggleFavorite: (bookId: string) => void;
  onReserveBook: (bookId: string, branchId: string, callNumber: string) => void;
  onRequestCancelReservation: (book: Book, reservation: BookReservation) => void;
  onRequireAuth: () => void;
}

export const BookModal: React.FC<BookModalProps> = ({
  book,
  branches,
  lang,
  dict,
  user,
  onClose,
  onToggleFavorite,
  onReserveBook,
  onRequestCancelReservation,
  onRequireAuth,
}) => {
  const isFav = Boolean(user?.favoriteBookIds.includes(book.id));
  const existingReservation = user?.reservedBooks.find(
    (r) => r.bookId === book.id
  );

  const firstAvailable =
    book.availability.find((a) => a.copiesAvailable > 0) ?? book.availability[0];
  const [selectedBranchId, setSelectedBranchId] = useState<string>(
    existingReservation?.branchId ?? firstAvailable?.branchId ?? ''
  );

  const getBranchName = (id: string) => {
    const b = branches.find((item) => item.id === id);
    return b ? getText(b.name, lang) : id;
  };

  const selectedAvailability = book.availability.find(
    (a) => a.branchId === selectedBranchId
  );

  return (
    <ModalWrapper
      title={lang === 'be' ? 'Выданне з каталога' : 'Издание из каталога'}
      onClose={onClose}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          {/* Right column: Book Cover */}
          <div className="md:col-span-4 md:order-2 max-w-[230px] w-full mx-auto md:max-w-none">
            <BookCoverArtwork
              book={book}
              lang={lang}
              className="aspect-[3/4] rounded-lg border border-border-warm shadow-sm"
            />
          </div>

          {/* Left column: Title + Modest Author + Publication metadata & annotation right next to cover */}
          <div className="md:col-span-8 md:order-1 space-y-3.5">
            <div className="space-y-1">
              <h3 className="font-display text-xl sm:text-2xl font-bold text-ink leading-snug">
                {getText(book.title, lang)}
              </h3>
              <div className="text-base font-medium text-ink/85">
                {getText(book.author, lang)}
              </div>
              <div className="text-xs text-muted pt-0.5">
                {getText(book.genre, lang)}
              </div>
            </div>

            <div className="space-y-1 text-sm text-ink">
              <div>
                <span className="font-display font-bold">
                  {lang === 'be' ? 'Выдавецтва:' : 'Издательство:'}
                </span>{' '}
                <span>{getText(book.publisher, lang)}</span>
              </div>
              <div>
                <span className="font-display font-bold">ISBN:</span>{' '}
                <span className="tabular-nums">{book.isbn}</span>
              </div>
            </div>

            <div className="space-y-1">
              <h4 className="font-display text-sm font-bold text-ink">
                {lang === 'be' ? 'Анатацыя' : 'Аннотация'}
              </h4>
              <p className="text-sm text-ink leading-relaxed">
                {getText(book.annotation, lang)}
              </p>
            </div>
          </div>
        </div>

        {/* Full-width Availability & Branch Selection without gray horizontal lines */}
        <div className="space-y-2 pt-1">
          <h4 className="font-display text-sm font-bold text-ink">
            {lang === 'be'
              ? 'Наяўнасць і выбар філіяла для браніравання'
              : 'Наличие и выбор филиала для бронирования'}
          </h4>
          <ul className="space-y-1 text-xs">
            {book.availability.map((item) => {
              const isSelected = selectedBranchId === item.branchId;
              const canSelect = item.copiesAvailable > 0 && !existingReservation;
              return (
                <li
                  key={item.branchId}
                  className={`py-2 px-2.5 rounded-md flex items-center justify-between gap-3 transition-colors ${
                    isSelected ? 'bg-paper' : ''
                  }`}
                >
                  <div className="min-w-0 flex flex-col sm:flex-row sm:items-center sm:gap-3">
                    <label
                      className={`inline-flex items-center gap-2.5 font-medium text-ink ${
                        canSelect ? 'cursor-pointer' : 'cursor-default'
                      }`}
                    >
                      {!existingReservation && (
                        <>
                          <input
                            type="radio"
                            name="reserve-branch"
                            value={item.branchId}
                            checked={isSelected}
                            disabled={!canSelect}
                            onChange={() => setSelectedBranchId(item.branchId)}
                            className="sr-only peer"
                          />
                          <span
                            aria-hidden="true"
                            className={`h-4 w-4 rounded-full border-[1.5px] flex items-center justify-center shrink-0 transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-ochre peer-focus-visible:outline-offset-2 ${
                              isSelected
                                ? 'border-library bg-surface'
                                : canSelect
                                ? 'border-border-warm bg-surface'
                                : 'border-border-warm/60 bg-paper opacity-50'
                            }`}
                          >
                            {isSelected && (
                              <span className="h-2 w-2 rounded-full bg-library" />
                            )}
                          </span>
                        </>
                      )}
                      <span>{getBranchName(item.branchId)}</span>
                    </label>
                    <span
                      className={`text-xs text-muted font-normal tabular-nums ${
                        !existingReservation ? 'pl-[26px] sm:pl-0' : ''
                      }`}
                    >
                      {lang === 'be' ? 'Шыфр' : 'Шифр'}: {item.callNumber}
                    </span>
                  </div>
                  <span
                    className={`tabular-nums shrink-0 font-medium ${
                      item.copiesAvailable > 0 ? 'text-ink' : 'text-muted'
                    }`}
                  >
                    {item.copiesAvailable} экз.
                  </span>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Reservation + Relocated Favorite Action Row */}
        <div className="space-y-3">
          {existingReservation && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-md bg-paper text-xs">
              <div className="space-y-0.5">
                <div className="font-bold text-ink">
                  {lang === 'be'
                    ? 'Экзэмпляр забраніраваны'
                    : 'Экземпляр забронирован'}
                </div>
                <div className="text-ink">
                  {getBranchName(existingReservation.branchId)}
                </div>
                <div className="text-muted tabular-nums">
                  {lang === 'be' ? 'Шыфр' : 'Шифр'}: {existingReservation.callNumber},{' '}
                  {lang === 'be'
                    ? `забраць да ${existingReservation.pickupUntil}`
                    : `получить до ${existingReservation.pickupUntil}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onRequestCancelReservation(book, existingReservation)}
                className="h-9 px-4 rounded-md border border-danger/35 bg-surface text-xs font-semibold text-danger hover:bg-danger hover:text-white transition-colors shrink-0 self-start sm:self-center"
              >
                {t(dict, 'btnBookReserved', lang)}
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {!existingReservation &&
              (user ? (
                <button
                  type="button"
                  disabled={!selectedAvailability || selectedAvailability.copiesAvailable < 1}
                  onClick={() => {
                    if (selectedAvailability) {
                      onReserveBook(
                        book.id,
                        selectedAvailability.branchId,
                        selectedAvailability.callNumber
                      );
                    }
                  }}
                  className="h-10 px-5 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover disabled:opacity-50 inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {t(dict, 'btnBookReserve', lang)}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onRequireAuth}
                  className="h-10 px-5 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
                >
                  {lang === 'be'
                    ? 'Увайсці для браніравання'
                    : 'Войти для бронирования'}
                </button>
              ))}

            <button
              type="button"
              onClick={() => (user ? onToggleFavorite(book.id) : onRequireAuth())}
              className={`h-10 inline-flex items-center justify-center gap-2 px-4 rounded-md border text-sm font-semibold transition-colors whitespace-nowrap ${
                isFav
                  ? 'border-ochre/55 bg-favorite-soft text-ink hover:bg-favorite-soft-hover'
                  : 'border-border-warm bg-surface text-ink hover:border-ochre hover:text-ochre'
              }`}
            >
              <Heart
                className={`h-4 w-4 shrink-0 text-ochre ${isFav ? 'fill-current' : ''}`}
                aria-hidden="true"
              />
              <span>
                {isFav
                  ? t(dict, 'btnBookFavoriteRemove', lang)
                  : t(dict, 'btnBookFavoriteAdd', lang)}
              </span>
            </button>
          </div>
        </div>
      </div>
    </ModalWrapper>
  );
};

/* 4. Branch Map Modal */
interface BranchMapModalProps {
  branch: Branch;
  branches: Branch[];
  lang: Language;
  onClose: () => void;
}

export const BranchMapModal: React.FC<BranchMapModalProps> = ({
  branch,
  branches,
  lang,
  onClose,
}) => {
  return (
    <ModalWrapper
      title={getText(branch.name, lang)}
      onClose={onClose}
      maxWidthClass="max-w-4xl"
    >
      <YandexMapWidget
        branches={branches}
        lang={lang}
        initialBranchId={branch.id}
      />
    </ModalWrapper>
  );
};

/* 5. Auth Modal */
export interface RegisterPayload {
  lastName: string;
  firstName: string;
  patronymic: string;
  email: string;
  password: string;
}

interface AuthModalProps {
  mode: 'login' | 'register';
  lang: Language;
  dict: TranslationMap;
  authError: string | null;
  onClearAuthError?: () => void;
  onSwitchMode: (mode: 'login' | 'register') => void;
  onClose: () => void;
  onLogin: (email: string, password: string) => void;
  onRegister: (payload: RegisterPayload) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  mode,
  lang,
  dict,
  authError,
  onClearAuthError,
  onSwitchMode,
  onClose,
  onLogin,
  onRegister,
}) => {
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [patronymic, setPatronymic] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'login') {
      const errs = validateLoginForm({ email, password }, lang);
      setErrors(errs);
      if (Object.keys(errs).length === 0) {
        onLogin(email.trim(), password);
      }
    } else {
      const errs = validateRegistrationForm(
        { lastName, firstName, patronymic, email, password },
        lang
      );
      setErrors(errs);
      if (Object.keys(errs).length === 0) {
        onRegister({
          lastName: lastName.trim(),
          firstName: firstName.trim(),
          patronymic: patronymic.trim(),
          email: email.trim(),
          password,
        });
      }
    }
  };

  return (
    <ModalWrapper
      title={
        mode === 'login'
          ? t(dict, 'btnLogin', lang)
          : t(dict, 'btnRegister', lang)
      }
      onClose={onClose}
      maxWidthClass="max-w-md"
    >
      <form onSubmit={handleSubmit} noValidate className={mode === 'register' ? 'space-y-2.5' : 'space-y-4'}>
        {mode === 'register' && (
          <div className="space-y-2.5">
            <div>
              <label
                htmlFor="auth-lastname"
                className="block text-xs font-semibold text-ink mb-1"
              >
                {t(dict, 'fieldLastName', lang, 'Фамилия')}
              </label>
              <input
                id="auth-lastname"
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
                className={`w-full rounded-md border bg-surface px-3 py-1.5 text-sm text-ink focus:border-ochre ${
                  errors.lastName ? 'border-danger' : 'border-border-warm'
                }`}
              />
              {errors.lastName && (
                <p className="mt-1 text-xs text-danger">{errors.lastName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="auth-firstname"
                className="block text-xs font-semibold text-ink mb-1"
              >
                {t(dict, 'fieldFirstName', lang, 'Имя')}
              </label>
              <input
                id="auth-firstname"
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
                className={`w-full rounded-md border bg-surface px-3 py-1.5 text-sm text-ink focus:border-ochre ${
                  errors.firstName ? 'border-danger' : 'border-border-warm'
                }`}
              />
              {errors.firstName && (
                <p className="mt-1 text-xs text-danger">{errors.firstName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="auth-patronymic"
                className="block text-xs font-semibold text-ink mb-1"
              >
                {t(dict, 'fieldPatronymic', lang, 'Отчество')}
              </label>
              <input
                id="auth-patronymic"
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
                className={`w-full rounded-md border bg-surface px-3 py-1.5 text-sm text-ink focus:border-ochre ${
                  errors.patronymic ? 'border-danger' : 'border-border-warm'
                }`}
              />
              {errors.patronymic && (
                <p className="mt-1 text-xs text-danger">{errors.patronymic}</p>
              )}
            </div>
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-semibold text-ink mb-1">
            {t(dict, 'fieldEmail', lang)}
          </label>
          <input
            id="auth-email"
            type="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: '' }));
              }
              if (authError) onClearAuthError?.();
            }}
            aria-invalid={Boolean(errors.email)}
            className={`w-full rounded-md border bg-surface px-3 ${mode === 'register' ? 'py-1.5' : 'py-2'} text-sm text-ink focus:border-ochre ${
              errors.email ? 'border-danger' : 'border-border-warm'
            }`}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-danger">{errors.email}</p>
          )}
        </div>

        <div>
          <label htmlFor="auth-password" className="block text-xs font-semibold text-ink mb-1">
            {t(dict, 'fieldPassword', lang)}
          </label>
          <input
            id="auth-password"
            type="password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (errors.password) {
                setErrors((prev) => ({ ...prev, password: '' }));
              }
              if (authError) onClearAuthError?.();
            }}
            aria-invalid={Boolean(errors.password)}
            className={`w-full rounded-md border bg-surface px-3 ${mode === 'register' ? 'py-1.5' : 'py-2'} text-sm text-ink focus:border-ochre ${
              errors.password ? 'border-danger' : 'border-border-warm'
            }`}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-danger">{errors.password}</p>
          )}

          {mode === 'register' && (
            <p className="mt-1 text-[11px] text-muted">
              {lang === 'be'
                ? 'Умовы пароля: мінімум 8 сімвалаў, хаця б адна літара і лічба, без прабелаў'
                : 'Условия пароля: минимум 8 символов, хотя бы одна буква и цифра, без пробелов'}
            </p>
          )}
        </div>

        {authError && (
          <div
            role="alert"
            className="rounded-md border border-danger/35 bg-danger/5 px-3 py-2 text-xs font-medium text-danger"
          >
            {authError}
          </div>
        )}

        <button
          type="submit"
          className="w-full h-10 px-4 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
        >
          {mode === 'login'
            ? t(dict, 'btnLogin', lang)
            : t(dict, 'btnRegister', lang)}
        </button>

        <div className="pt-1 text-center text-xs text-muted">
          {mode === 'login' ? (
            <button
              type="button"
              onClick={() => {
                setErrors({});
                onSwitchMode('register');
              }}
              className="text-ink font-semibold underline underline-offset-4 decoration-ochre hover:text-ochre transition-colors"
            >
              {lang === 'be'
                ? 'Няма акаўнта? Зарэгістравацца'
                : 'Нет аккаунта? Зарегистрироваться'}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setErrors({});
                onSwitchMode('login');
              }}
              className="text-ink font-semibold underline underline-offset-4 decoration-ochre hover:text-ochre transition-colors"
            >
              {lang === 'be'
                ? 'Ужо ёсць акаўнт? Увайсці'
                : 'Уже есть аккаунт? Войти'}
            </button>
          )}
        </div>
      </form>
    </ModalWrapper>
  );
};

/* 6. Confirmation Modal */
interface ConfirmModalProps {
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  title,
  message,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onClose,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative w-full max-w-md rounded-lg border border-border-warm bg-surface shadow-2xl overflow-hidden animate-dropdown">
        <div className="p-6 space-y-4">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-full bg-danger/10 text-danger flex items-center justify-center shrink-0">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="space-y-1.5 min-w-0">
              <h2 className="font-display text-lg font-bold text-ink leading-snug">
                {title}
              </h2>
              <p className="text-sm text-muted leading-relaxed">{message}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="h-10 px-4 rounded-md border border-border-warm bg-paper text-sm font-semibold text-ink hover:border-ochre hover:text-ochre transition-colors"
            >
              {cancelLabel}
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="h-10 px-4 rounded-md bg-danger text-white text-sm font-semibold hover:bg-danger-hover transition-colors shadow-sm"
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
