import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Users,
} from 'lucide-react';
import type {
  Branch,
  Language,
  PageId,
  TranslationMap,
  UserProfile,
} from '../types/library';
import {
  formatBranchAddressAfterCity,
  getDisplayFirstName,
  getText,
  t,
  validateContactForm,
} from '../utils/filters';
import { BranchHoursList } from './BranchHoursList';
import { Breadcrumbs } from './Breadcrumbs';
import { YandexMapWidget } from './YandexMapWidget';

interface ContactsPageProps {
  lang: Language;
  dict: TranslationMap;
  branches: Branch[];
  user: UserProfile | null;
  onNavigate: (page: PageId) => void;
  onNotify?: (text: string, tone?: 'success' | 'warning') => void;
}

const QUESTION_TOPICS = [
  {
    id: 'books',
    ru: 'Наличие и бронирование книг',
    be: 'Наяўнасць і браніраванне кніг',
  },
  {
    id: 'schedule',
    ru: 'График работы и правила записи',
    be: 'Графік працы і правілы запісу',
  },
  {
    id: 'events',
    ru: 'Мероприятия, лекции и экскурсии',
    be: 'Мерапрыемствы, лекцыі і экскурсіі',
  },
  {
    id: 'extension',
    ru: 'Продление срока пользования изданиями',
    be: 'Працягненне тэрміну карыстання выданнямі',
  },
  {
    id: 'other',
    ru: 'Сотрудничество и иные обращения',
    be: 'Супрацоўніцтва і іншыя звароты',
  },
];

const DEPARTMENT_HEADS = [
  {
    dept: {
      ru: 'Отдел информационно-библиографической работы',
      be: 'Аддзел інфармацыйна-бібліяграфічнай працы',
    },
    head: {
      ru: 'Таяновская Людмила Леонидовна',
      be: 'Таяноўская Людміла Леанідаўна',
    },
    phone: '+375 (17) 242-21-15',
    tel: '+375172422115',
  },
  {
    dept: {
      ru: 'Отдел формирования библиотечного фонда',
      be: 'Аддзел фарміравання бібліятэчнага фонду',
    },
    head: {
      ru: 'Каминская Валентина Анатольевна',
      be: 'Камінская Валянціна Анатольеўна',
    },
    phone: '+375 (17) 374-31-94',
    tel: '+375173743194',
  },
  {
    dept: {
      ru: 'Отдел обслуживания и информации',
      be: 'Аддзел абслугоўвання і інфармацыі',
    },
    head: {
      ru: 'Комаровская Наталья Константиновна',
      be: 'Камароўская Наталля Канстанцінаўна',
    },
    phone: '+375 (17) 243-44-32',
    tel: '+375172434432',
  },
  {
    dept: {
      ru: 'Отдел маркетинга и социокультурной деятельности',
      be: 'Аддзел маркетынгу і сацыякультурнай дзейнасці',
    },
    head: {
      ru: 'Гудь Ольга Вячеславовна',
      be: 'Гудзь Вольга Вячаславаўна',
    },
    phone: '+375 (17) 243-46-21',
    tel: '+375172434621',
  },
  {
    dept: {
      ru: 'Кадровая служба',
      be: 'Кадравая служба',
    },
    head: {
      ru: 'Мелещик Диана Сергеевна',
      be: 'Мялешчык Дзіяна Сяргееўна',
    },
    phone: '+375 (17) 255-43-51',
    tel: '+375172554351',
  },
];

export const ContactsPage: React.FC<ContactsPageProps> = ({
  lang,
  dict,
  branches,
  user,
  onNavigate,
  onNotify,
}) => {
  const centralBranch = branches.find((b) => b.isCentral) ?? branches[0];
  const [name, setName] = useState(() => (user ? getDisplayFirstName(user) : ''));
  const [email, setEmail] = useState(() => (user ? user.email : ''));
  const [topic, setTopic] = useState('');
  const [branchId, setBranchId] = useState('central');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedNote, setSubmittedNote] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setName(getDisplayFirstName(user));
      setEmail(user.email);
      setErrors((prev) => ({ ...prev, name: '', email: '' }));
    } else {
      setName('');
      setEmail('');
      setErrors((prev) => ({ ...prev, name: '', email: '' }));
    }
  }, [user?.id, user]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateContactForm(
      { name, email, topic, message },
      lang
    );
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const selectedBranch = branches.find((b) => b.id === branchId);
    const branchTitle = selectedBranch
      ? getText(selectedBranch.name, lang)
      : lang === 'be'
      ? 'Цэнтральную бібліятэку імя Янкі Купалы'
      : 'Центральную библиотеку им. Янки Купалы';

    const note =
      lang === 'be'
        ? `Дзякуй, ${cleanName}! Ваша пытанне накіравана ў ${branchTitle}. Адказ прыйдзе на ${cleanEmail}.`
        : `Спасибо, ${cleanName}! Ваш вопрос направлен в ${branchTitle}. Ответ придёт на ${cleanEmail}.`;
    setSubmittedNote(note);
    onNotify?.(
      lang === 'be'
        ? 'Паведамленне бібліятэкару паспяхова адпраўлена'
        : 'Сообщение библиотекарю успешно отправлено',
      'success'
    );

    if (!user) {
      setName('');
      setEmail('');
    }
    setTopic('');
    setMessage('');
    setErrors({});
  };

  return (
    <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-14 py-7 sm:py-9 space-y-9">
      <header className="space-y-2">
        <Breadcrumbs
          lang={lang}
          dict={dict}
          onNavigate={onNavigate}
          items={[{ label: t(dict, 'navContacts', lang) }]}
        />
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-ink">
          {t(dict, 'navContacts', lang)}
        </h1>
      </header>

      {/* Main Balanced Two-Column Layout: Left Directory + Right Sticky Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Left Column: Structured Contact Directory (uniform two-level calm hierarchy) */}
        <div className="lg:col-span-7 space-y-9">
          {/* 1. Primary Reference */}
          <section
            aria-label={lang === 'be' ? 'Асноўныя кантакты' : 'Основные контакты'}
            className="space-y-4"
          >
            <h2 className="font-display text-xl font-bold text-ink">
              {lang === 'be' ? 'Асноўныя кантакты' : 'Основные контакты'}
            </h2>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="h-4 w-4 text-ochre shrink-0 mt-1" aria-hidden="true" />
                <div className="space-y-1">
                  <dt className="text-xs text-muted">
                    {lang === 'be' ? 'Адрас і адзіная даведачная' : 'Адрес и единая справочная'}
                  </dt>
                  <dd className="space-y-1 text-sm font-normal text-ink">
                    <div>
                      {centralBranch
                        ? formatBranchAddressAfterCity(
                            getText(centralBranch.address, lang),
                            getText(centralBranch.district, lang)
                          )
                        : lang === 'be'
                        ? '220123, г. Мінск, Савецкі раён, вул. Веры Харужай, д. 16'
                        : '220123, г. Минск, Советский район, ул. Веры Хоружей, д. 16'}
                    </div>
                    <div>
                      <a
                        href="tel:+375172434432"
                        className="tabular-nums text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                      >
                        +375 (17) 243-44-32
                      </a>
                    </div>
                  </dd>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-4 w-4 text-ochre shrink-0 mt-1" aria-hidden="true" />
                <div className="space-y-1">
                  <dt className="text-xs text-muted">
                    {lang === 'be' ? 'Электронная пошта і партал' : 'Электронная почта и портал'}
                  </dt>
                  <dd className="space-y-1 text-sm font-normal text-ink">
                    <div>
                      <a
                        href="mailto:cb@publib.by"
                        className="text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                      >
                        cb@publib.by
                      </a>
                    </div>
                    <div>
                      <a
                        href="https://publib.by/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                      >
                        <span>publib.by</span>
                        <ExternalLink className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                      </a>
                    </div>
                  </dd>
                </div>
              </div>

              <div className="sm:col-span-2 flex items-start gap-3">
                <Clock className="h-4 w-4 text-ochre shrink-0 mt-1" aria-hidden="true" />
                <div className="space-y-1.5">
                  <dt className="text-xs text-muted">
                    {lang === 'be'
                      ? 'Графік працы ЦБ імя Янкі Купалы'
                      : 'График работы ЦБ им. Янки Купалы'}
                  </dt>
                  <dd className="text-sm font-normal text-ink">
                    <BranchHoursList
                      hours={
                        centralBranch
                          ? getText(centralBranch.hours, lang)
                          : lang === 'be'
                          ? 'Зімовы рэжым (01.09–31.05): Пн–Пт 09:00–20:00, Сб–Ндз 10:00–18:00; Летні рэжым (01.06–31.08): Пн–Пт 11:00–19:00, Сб 10:00–18:00, Ндз – выхадны; Санітарны дзень – 3-ці чацвер месяца'
                          : 'Зимний режим (01.09–31.05): Пн–Пт 09:00–20:00, Сб–Вс 10:00–18:00; Летний режим (01.06–31.08): Пн–Пт 11:00–19:00, Сб 10:00–18:00, Вс – выходной; Санитарный день – 3-й четверг месяца'
                      }
                    />
                  </dd>
                </div>
              </div>
            </dl>
          </section>

          {/* 2. Administration & Founder */}
          <section className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-start">
            <div className="space-y-4">
              <div className="flex items-start gap-2">
                <Phone className="h-4 w-4 text-ochre shrink-0 mt-1" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-ink leading-snug">
                  {lang === 'be' ? 'ГУ «ЦСДПБ г. Мінска»' : 'ГУ «ЦСГПБ г. Минска»'}
                </h2>
              </div>

              <dl className="space-y-3.5 text-sm">
                <div className="space-y-0.5">
                  <dt className="text-xs text-muted">
                    {lang === 'be' ? 'Дырэктар' : 'Директор'}
                  </dt>
                  <dd className="space-y-0.5 font-normal text-ink">
                    <div>
                      {lang === 'be'
                        ? 'Чарняўская Алена Уладзіміраўна'
                        : 'Чернявская Елена Владимировна'}
                    </div>
                    <div className="tabular-nums flex flex-wrap items-center gap-x-4 gap-y-0.5">
                      <a
                        href="tel:+375172422172"
                        className="text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                      >
                        +375 (17) 242-21-72
                      </a>
                      <a
                        href="mailto:direktor@publib.by"
                        className="text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                      >
                        direktor@publib.by
                      </a>
                    </div>
                    <div className="text-xs text-muted pt-0.5">
                      {lang === 'be'
                        ? 'Прыёмныя дні: 1-я серада месяца 15:00 – 19:00, каб. № 6'
                        : 'Приёмные дни: 1-я среда месяца 15:00 – 19:00, каб. № 6'}
                    </div>
                  </dd>
                </div>

                <div className="space-y-0.5">
                  <dt className="text-xs text-muted">
                    {lang === 'be' ? 'Намеснік дырэктара' : 'Заместитель директора'}
                  </dt>
                  <dd className="space-y-0.5 font-normal text-ink">
                    <div>
                      {lang === 'be'
                        ? 'Забалоцец Вікторыя Мікалаеўна'
                        : 'Заболотец Виктория Николаевна'}
                    </div>
                    <div>
                      <a
                        href="tel:+375172423581"
                        className="tabular-nums text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                      >
                        +375 (17) 242-35-81
                      </a>
                    </div>
                  </dd>
                </div>

                <div className="space-y-0.5">
                  <dt className="text-xs text-muted">
                    {lang === 'be'
                      ? 'Намеснік дырэктара па гасп. частцы'
                      : 'Заместитель директора по хоз. части'}
                  </dt>
                  <dd className="space-y-0.5 font-normal text-ink">
                    <div>
                      {lang === 'be'
                        ? 'Сагун Таццяна Віктараўна'
                        : 'Сагун Татьяна Викторовна'}
                    </div>
                    <div>
                      <a
                        href="tel:+375172422856"
                        className="tabular-nums text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                      >
                        +375 (17) 242-28-56
                      </a>
                    </div>
                  </dd>
                </div>
              </dl>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-2">
                <Building2 className="h-4 w-4 text-ochre shrink-0 mt-1" aria-hidden="true" />
                <h2 className="font-display text-lg font-bold text-ink leading-snug">
                  {lang === 'be'
                    ? 'Упраўленне культуры Мінгарвыканкама'
                    : 'Управление культуры Мингорисполкома'}
                </h2>
              </div>

              <dl className="space-y-3.5 text-sm">
                <div className="space-y-0.5">
                  <dt className="text-xs text-muted">
                    {lang === 'be' ? 'Начальнік упраўлення' : 'Начальник управления'}
                  </dt>
                  <dd className="font-normal text-ink">
                    {lang === 'be'
                      ? 'Лучына Кацярына Пятроўна'
                      : 'Лучина Екатерина Петровна'}
                  </dd>
                </div>

                <div className="space-y-0.5">
                  <dt className="text-xs text-muted">
                    {lang === 'be' ? 'Адрас' : 'Адрес'}
                  </dt>
                  <dd className="font-normal text-ink">
                    {lang === 'be'
                      ? '220004, г. Мінск, вул. Ракаўская, д. 17 (3 паверх)'
                      : '220004, г. Минск, ул. Раковская, д. 17 (3 этаж)'}
                  </dd>
                </div>

                <div className="space-y-0.5">
                  <dt className="text-xs text-muted">
                    {lang === 'be' ? 'Тэлефон і анлайн-сувязь' : 'Телефон и онлайн-связь'}
                  </dt>
                  <dd className="flex flex-wrap items-center gap-x-4 gap-y-1 font-normal text-ink">
                    <a
                      href="tel:+375172727651"
                      className="tabular-nums text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                    >
                      +375 (17) 272-76-51
                    </a>
                    <a
                      href="mailto:uk@minsk.gov.by"
                      className="text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                    >
                      uk@minsk.gov.by
                    </a>
                    <a
                      href="https://www.uk.minsk.gov.by"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-ink hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                    >
                      <span>uk.minsk.gov.by</span>
                      <ExternalLink className="h-4 w-4 text-ochre shrink-0" aria-hidden="true" />
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          {/* 3. Structural Divisions & Heads */}
          <section className="space-y-4">
            <div className="flex items-start gap-2">
              <Users className="h-4 w-4 text-ochre shrink-0 mt-1" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-ink leading-snug">
                {lang === 'be'
                  ? 'Кіраўнікі структурных падраздзяленняў ЦБ імя Янкі Купалы'
                  : 'Руководители структурных подразделений ЦБ им. Янки Купалы'}
              </h2>
            </div>

            <div className="space-y-3">
              {DEPARTMENT_HEADS.map((item, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-1 sm:grid-cols-12 sm:items-baseline gap-1 sm:gap-4 py-1.5 text-sm"
                >
                  <div className="sm:col-span-5 text-xs text-muted leading-snug">
                    {getText(item.dept, lang)}
                  </div>
                  <div className="sm:col-span-4 font-normal text-ink">
                    {getText(item.head, lang)}
                  </div>
                  <div className="sm:col-span-3 sm:text-right">
                    <a
                      href={`tel:${item.tel}`}
                      className="font-normal text-ink tabular-nums hover:text-ochre underline underline-offset-4 decoration-ochre transition-colors"
                    >
                      {item.phone}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: Compact Sticky Feedback Form */}
        <aside className="lg:col-span-5 lg:sticky lg:top-20 rounded-lg border border-border-warm bg-paper p-5 sm:p-6 space-y-4">
          <div className="flex items-start gap-2">
            <MessageSquare className="h-4 w-4 text-ochre shrink-0 mt-1.5" aria-hidden="true" />
            <h2 className="font-display text-xl font-bold text-ink leading-snug">
              {t(dict, 'contactsFormTitle', lang)}
            </h2>
          </div>

          {submittedNote && (
            <div
              role="status"
              className="rounded-md border border-ochre/45 bg-surface p-3.5 flex items-start gap-2.5 text-sm text-ink"
            >
              <CheckCircle2 className="h-4 w-4 text-ochre shrink-0 mt-0.5" aria-hidden="true" />
              <span>{submittedNote}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-semibold text-ink mb-1">
                {t(dict, 'fieldName', lang)}
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (errors.name) {
                    setErrors((prev) => ({ ...prev, name: '' }));
                  }
                }}
                aria-invalid={Boolean(errors.name)}
                className={`w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink focus:border-ochre ${
                  errors.name ? 'border-danger' : 'border-border-warm'
                }`}
              />
              {errors.name && (
                <p className="mt-1 text-xs text-danger">{errors.name}</p>
              )}
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-xs font-semibold text-ink mb-1">
                {t(dict, 'fieldEmail', lang)}
              </label>
              <input
                id="contact-email"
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

            <div>
              <label htmlFor="contact-topic" className="block text-xs font-semibold text-ink mb-1">
                {lang === 'be' ? 'Тэматыка звароту' : 'Тематика обращения'}
              </label>
              <select
                id="contact-topic"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  if (errors.topic) {
                    setErrors((prev) => ({ ...prev, topic: '' }));
                  }
                }}
                aria-invalid={Boolean(errors.topic)}
                className={`w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink focus:border-ochre ${
                  errors.topic ? 'border-danger' : 'border-border-warm'
                }`}
              >
                <option value="">
                  {lang === 'be' ? 'Абярыце тэматыку...' : 'Выберите тематику...'}
                </option>
                {QUESTION_TOPICS.map((item) => (
                  <option key={item.id} value={item.id}>
                    {getText(item, lang)}
                  </option>
                ))}
              </select>
              {errors.topic && (
                <p className="mt-1 text-xs text-danger">{errors.topic}</p>
              )}
            </div>

            <div>
              <label htmlFor="contact-branch" className="block text-xs font-semibold text-ink mb-1">
                {lang === 'be' ? 'Бібліятэка-адрасат' : 'Библиотека-адресат'}
              </label>
              <select
                id="contact-branch"
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full rounded-md border border-border-warm bg-surface px-3 py-2 text-sm text-ink focus:border-ochre"
              >
                {branches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {getText(b.name, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold text-ink mb-1">
                {t(dict, 'fieldMessage', lang)}
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (errors.message) {
                    setErrors((prev) => ({ ...prev, message: '' }));
                  }
                }}
                aria-invalid={Boolean(errors.message)}
                className={`w-full rounded-md border bg-surface px-3 py-2 text-sm text-ink focus:border-ochre ${
                  errors.message ? 'border-danger' : 'border-border-warm'
                }`}
              />
              <div className="mt-1 flex items-center justify-between text-[11px] text-muted">
                <span>
                  {errors.message ? (
                    <span className="text-danger">{errors.message}</span>
                  ) : lang === 'be' ? (
                    'Ад 10 да 1000 сімвалаў'
                  ) : (
                    'От 10 до 1000 символов'
                  )}
                </span>
                <span className="tabular-nums">{message.trim().length} / 1000</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-10 px-6 rounded-md bg-library text-white text-sm font-semibold hover:bg-library-hover inline-flex items-center justify-center transition-colors whitespace-nowrap"
            >
              {t(dict, 'btnSend', lang)}
            </button>
          </form>
        </aside>
      </div>

      {/* Full-Width Map Below */}
      <section aria-label={lang === 'be' ? 'Цэнтральная бібліятэка на карце' : 'Центральная библиотека на карте'}>
        <YandexMapWidget branches={branches} lang={lang} initialBranchId="central" />
      </section>
    </div>
  );
};
