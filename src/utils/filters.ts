import type {
  AgeRating,
  Book,
  BookReservation,
  Branch,
  Language,
  LibraryEvent,
  LocalizedText,
  TranslationMap,
  WeekdayKey,
} from '../types/library';

export function getText(text: LocalizedText | undefined, lang: Language): string {
  if (!text) return '';
  return text[lang] || text.ru || '';
}

export function t(
  dict: TranslationMap,
  key: string,
  lang: Language,
  fallback = ''
): string {
  const entry = dict[key];
  if (!entry) return fallback || key;
  return entry[lang] || entry.ru || fallback || key;
}

export interface BookFilterState {
  query: string;
  genre: string;
  author: string;
}

export function filterBooks(
  books: Book[],
  filters: BookFilterState,
  lang: Language
): Book[] {
  const normalizedQuery = filters.query.trim().toLowerCase();
  return books.filter((book) => {
    const title = getText(book.title, lang).toLowerCase();
    const author = getText(book.author, lang);
    const genre = getText(book.genre, lang);

    const matchesQuery =
      normalizedQuery === '' ||
      title.includes(normalizedQuery) ||
      author.toLowerCase().includes(normalizedQuery) ||
      genre.toLowerCase().includes(normalizedQuery);

    const matchesGenre = filters.genre === 'all' || genre === filters.genre;
    const matchesAuthor = filters.author === 'all' || author === filters.author;

    return matchesQuery && matchesGenre && matchesAuthor;
  });
}

export type EventPeriodFilter = 'all' | 'week1' | 'week2' | 'later' | 'weekend';

export interface EventFilterState {
  weekday: WeekdayKey | 'all';
  isoDate?: string | 'all';
  isoDates?: string[];
  period?: EventPeriodFilter;
  branchId: string;
  age: AgeRating | 'all';
}

function matchesEventPeriod(ev: LibraryEvent, period: EventPeriodFilter): boolean {
  if (period === 'all') return true;
  if (period === 'weekend') {
    return ev.weekday === 'sat' || ev.weekday === 'sun';
  }
  if (period === 'week1') {
    return ev.isoDate >= '2026-11-30' && ev.isoDate <= '2026-12-06';
  }
  if (period === 'week2') {
    return ev.isoDate >= '2026-12-07' && ev.isoDate <= '2026-12-13';
  }
  if (period === 'later') {
    return ev.isoDate >= '2026-12-14';
  }
  return true;
}

export function filterEvents(
  events: LibraryEvent[],
  filters: EventFilterState
): LibraryEvent[] {
  const period = filters.period ?? 'all';
  const hasMultiDates = Boolean(filters.isoDates && filters.isoDates.length > 0);
  return events.filter((ev) => {
    const matchesMultiDate = !hasMultiDates || filters.isoDates!.includes(ev.isoDate);
    const matchesDate =
      !filters.isoDate ||
      filters.isoDate === 'all' ||
      ev.isoDate === filters.isoDate;
    const matchesPeriod =
      hasMultiDates || (filters.isoDate && filters.isoDate !== 'all')
        ? true
        : matchesEventPeriod(ev, period);
    const matchesDay =
      hasMultiDates || (filters.isoDate && filters.isoDate !== 'all')
        ? true
        : filters.weekday === 'all' || ev.weekday === filters.weekday;
    const matchesBranch =
      filters.branchId === 'all' || ev.branchId === filters.branchId;
    const matchesAge = filters.age === 'all' || ev.age === filters.age;
    return (
      matchesMultiDate &&
      matchesDate &&
      matchesPeriod &&
      matchesDay &&
      matchesBranch &&
      matchesAge
    );
  });
}

export interface EventDateOption {
  isoDate: string;
  label: string;
  weekday: WeekdayKey;
  count: number;
}

const WEEKDAY_SHORT_MAP: Record<Language, Record<WeekdayKey, string>> = {
  ru: {
    mon: 'Пн',
    tue: 'Вт',
    wed: 'Ср',
    thu: 'Чт',
    fri: 'Пт',
    sat: 'Сб',
    sun: 'Вс',
  },
  be: {
    mon: 'Пн',
    tue: 'Аў',
    wed: 'Ср',
    thu: 'Чц',
    fri: 'Пт',
    sat: 'Сб',
    sun: 'Нд',
  },
};

const MONTH_SHORT_MAP: Record<Language, Record<string, string>> = {
  ru: {
    '11': 'ноя',
    '12': 'дек',
    '01': 'янв',
  },
  be: {
    '11': 'ліс',
    '12': 'сне',
    '01': 'сту',
  },
};

export function getUniqueEventDates(
  events: LibraryEvent[],
  lang: Language
): EventDateOption[] {
  const seen = new Map<string, { ev: LibraryEvent; count: number }>();
  events.forEach((ev) => {
    const existing = seen.get(ev.isoDate);
    if (!existing) {
      seen.set(ev.isoDate, { ev, count: 1 });
    } else {
      existing.count += 1;
    }
  });
  return Array.from(seen.values())
    .sort((a, b) => a.ev.isoDate.localeCompare(b.ev.isoDate))
    .map(({ ev, count }) => {
      const [, month, day] = ev.isoDate.split('-');
      const dayNum = Number(day);
      const monthName = MONTH_SHORT_MAP[lang][month] ?? month;
      const wd = WEEKDAY_SHORT_MAP[lang][ev.weekday];
      return {
        isoDate: ev.isoDate,
        weekday: ev.weekday,
        count,
        label: `${wd}, ${dayNum} ${monthName}`,
      };
    });
}

export function formatDateRu(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}.${match[2]}.${match[1]}`;
}

export function formatBranchAddressWithDistrict(
  address: string,
  district: string
): string {
  const addr = address.trim();
  const dist = district.trim();
  if (!dist) return addr;
  const match = /^(\d{6},\s*)(.+)$/.exec(addr);
  if (match) {
    return `${match[1]}${dist}, ${match[2]}`;
  }
  return addr ? `${addr}, ${dist}` : dist;
}

export function formatBranchAddressAfterCity(
  address: string,
  district: string
): string {
  const addr = address.trim();
  const dist = district.trim();
  if (!dist) return addr;
  const match = /^(\d{6},\s*г\.\s*[^,]+,\s*)(.+)$/.exec(addr);
  if (match) {
    return `${match[1]}${dist}, ${match[2]}`;
  }
  return formatBranchAddressWithDistrict(addr, dist);
}

function toLocalIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function formatPickupDeadline(
  lang: Language,
  days = 3,
  now = new Date()
): {
  reservedAt: string;
  pickupUntil: string;
  pickupUntilIso: string;
} {
  const until = new Date(now.getFullYear(), now.getMonth(), now.getDate() + days);
  const locale = lang === 'be' ? 'be-BY' : 'ru-RU';
  return {
    reservedAt: now.toLocaleDateString(locale),
    pickupUntil: until.toLocaleDateString(locale),
    pickupUntilIso: toLocalIsoDate(until),
  };
}

export function parseReservationDeadline(
  pickupUntil: string,
  pickupUntilIso?: string
): Date | null {
  if (pickupUntilIso) {
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(pickupUntilIso.trim());
    if (isoMatch) {
      return new Date(
        Number(isoMatch[1]),
        Number(isoMatch[2]) - 1,
        Number(isoMatch[3])
      );
    }
  }
  const dmyMatch = /^(\d{1,2})[./](\d{1,2})[./](\d{4})$/.exec(pickupUntil.trim());
  if (dmyMatch) {
    return new Date(
      Number(dmyMatch[3]),
      Number(dmyMatch[2]) - 1,
      Number(dmyMatch[1])
    );
  }
  const isoFallback = /^(\d{4})-(\d{2})-(\d{2})$/.exec(pickupUntil.trim());
  if (isoFallback) {
    return new Date(
      Number(isoFallback[1]),
      Number(isoFallback[2]) - 1,
      Number(isoFallback[3])
    );
  }
  return null;
}

export interface ReservationDeadlineStatus {
  isExpired: boolean;
  daysRemaining: number;
  isExpiringSoon: boolean;
}

export function getReservationDeadlineStatus(
  reservation: Pick<BookReservation, 'pickupUntil' | 'pickupUntilIso'>,
  now = new Date()
): ReservationDeadlineStatus {
  const deadlineDay = parseReservationDeadline(
    reservation.pickupUntil,
    reservation.pickupUntilIso
  );
  if (!deadlineDay) {
    return { isExpired: false, daysRemaining: 3, isExpiringSoon: false };
  }
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round(
    (deadlineDay.getTime() - today.getTime()) / (24 * 60 * 60 * 1000)
  );
  return {
    isExpired: diffDays < 0,
    daysRemaining: diffDays,
    isExpiringSoon: diffDays >= 0 && diffDays <= 1,
  };
}

export function filterValidReservations(
  reservations: BookReservation[],
  now = new Date()
): { active: BookReservation[]; expired: BookReservation[] } {
  const active: BookReservation[] = [];
  const expired: BookReservation[] = [];
  reservations.forEach((res) => {
    const status = getReservationDeadlineStatus(res, now);
    if (status.isExpired) {
      expired.push(res);
    } else {
      active.push(res);
    }
  });
  return { active, expired };
}

export function formatBranchPhones(phone: string, lang: Language): string[] {
  return phone
    .split(/[|;]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      // Convert trailing "(desc)" into "– desc" for uniform display
      let normalized = part.replace(/\s*\(([^)]+)\)\s*$/, ' – $1');
      if (lang === 'be') {
        normalized = normalized
          .replace(/абонемент/gi, 'абанемент')
          .replace(/читальный зал/gi, 'чытальная зала')
          .replace(
            /информационно-библиографическая служба/gi,
            'інфармацыйна-бібліяграфічная служба'
          );
      } else {
        normalized = normalized
          .replace(/абанемент/gi, 'абонемент')
          .replace(/чытальная зала/gi, 'читальный зал')
          .replace(
            /інфармацыйна-бібліяграфічная служба/gi,
            'информационно-библиографическая служба'
          );
      }
      return normalized;
    });
}

export interface BranchHoursGroup {
  heading?: string;
  lines: string[];
}

export function formatBranchHoursGroups(hours: string): BranchHoursGroup[] {
  const rawSegments = hours
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);

  const groups: BranchHoursGroup[] = [];
  let plainLines: string[] = [];

  const flushPlain = () => {
    if (plainLines.length > 0) {
      groups.push({ lines: plainLines });
      plainLines = [];
    }
  };

  rawSegments.forEach((seg) => {
    const colonMatch = /:\s+/.exec(seg);
    if (colonMatch) {
      const before = seg.slice(0, colonMatch.index).trim();
      const after = seg.slice(colonMatch.index + colonMatch[0].length).trim();
      const commaParts = after
        .split(',')
        .map((p) => p.trim())
        .filter(Boolean);

      // Section heading like "Зимний режим (01.09–31.05):" with 1+ schedule items
      const isWeekdayLine = /^(Пн|Вт|Ср|Чт|Пт|Сб|Вс|Аў|Аўт|Чц|Нд|Ндз)(?=$|[\s–—-])/i.test(before);
      if (!isWeekdayLine) {
        flushPlain();
        groups.push({
          heading: `${before}:`,
          lines: commaParts.length > 0 ? commaParts : after ? [after] : [],
        });
        return;
      }

      if (commaParts.length >= 2) {
        plainLines.push(`${before} ${commaParts[0]}`);
        commaParts.slice(1).forEach((extra) => plainLines.push(extra));
        return;
      }

      plainLines.push(`${before} ${after}`.trim());
      return;
    }

    const isSanitary = /санитарн|санітарн|сан\.\s*день/i.test(seg);
    if (isSanitary) {
      flushPlain();
      groups.push({ lines: [seg] });
      return;
    }

    const commaParts = seg
      .split(',')
      .map((p) => p.trim())
      .filter(Boolean);
    if (commaParts.length >= 2) {
      commaParts.forEach((part) => plainLines.push(part));
    } else {
      plainLines.push(seg);
    }
  });

  flushPlain();
  return groups;
}

export function formatBranchHoursLines(hours: string): string[] {
  return formatBranchHoursGroups(hours).flatMap((group) =>
    group.heading ? [group.heading, ...group.lines] : group.lines
  );
}

export interface BranchFilterState {
  query: string;
  district: string;
}

export function filterBranches(
  branches: Branch[],
  filters: BranchFilterState,
  lang: Language
): Branch[] {
  const q = filters.query.trim().toLowerCase();
  return branches.filter((branch) => {
    const name = getText(branch.name, lang).toLowerCase();
    const address = getText(branch.address, lang).toLowerCase();
    const district = getText(branch.district, lang);
    const metro = getText(branch.metro, lang).toLowerCase();

    const matchesQuery =
      q === '' ||
      name.includes(q) ||
      address.includes(q) ||
      district.toLowerCase().includes(q) ||
      metro.includes(q);

    const matchesDistrict =
      filters.district === 'all' || district === filters.district;

    return matchesQuery && matchesDistrict;
  });
}

export interface ValidationErrors {
  [field: string]: string;
}

const ASCII_LOCAL_PART_REGEX =
  /^[A-Za-z0-9](?:[A-Za-z0-9._+-]{0,62}[A-Za-z0-9])?$/;
const ASCII_DOMAIN_REGEX =
  /^(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,24}$/;
const NAME_PART_REGEX = /^[A-Za-zА-Яа-яЁёІіЎў'’-]{2,40}$/;
const CONTACT_NAME_REGEX = /^[A-Za-zА-Яа-яЁёІіЎў\s'’-]{2,60}$/;

export type NameFieldKind = 'lastName' | 'firstName' | 'patronymic' | 'contactName';

export function validatePersonNamePart(
  rawValue: string,
  kind: NameFieldKind,
  lang: Language
): string | null {
  const trimmed = rawValue.trim();

  if (!trimmed) {
    if (lang === 'be') {
      if (kind === 'lastName') return 'Увядзіце прозвішча';
      if (kind === 'patronymic') return 'Увядзіце імя па бацьку';
      return 'Увядзіце імя';
    }
    if (kind === 'lastName') return 'Введите фамилию';
    if (kind === 'patronymic') return 'Введите отчество';
    return 'Введите имя';
  }

  const allowSpaces = kind === 'firstName' || kind === 'contactName';
  const allowedCharsRegex = allowSpaces
    ? /^[A-Za-zА-Яа-яЁёІіЎў\s'’-]+$/
    : /^[A-Za-zА-Яа-яЁёІіЎў'’-]+$/;
  const strictRegex = allowSpaces ? CONTACT_NAME_REGEX : NAME_PART_REGEX;

  if (strictRegex.test(trimmed)) {
    const letterCount = (trimmed.match(/[A-Za-zА-Яа-яЁёІіЎў]/g) ?? []).length;
    if (letterCount >= 2) return null;
  }

  const hasDigits = /\d/.test(trimmed);
  const hasOtherInvalidChars = !allowedCharsRegex.test(trimmed) && !hasDigits;
  const letterCount = (trimmed.match(/[A-Za-zА-Яа-яЁёІіЎў]/g) ?? []).length;
  const tooShort = letterCount < 2;

  if (lang === 'be') {
    const label =
      kind === 'lastName'
        ? 'Прозвішча павінна'
        : kind === 'patronymic'
        ? 'Імя па бацьку павінна'
        : 'Імя павінна';
    const negLabel =
      kind === 'lastName'
        ? 'Прозвішча не павінна'
        : kind === 'patronymic'
        ? 'Імя па бацьку не павінна'
        : 'Імя не павінна';

    if (trimmed.length > (allowSpaces ? 60 : 40)) {
      return `${label} быць не даўжэйшым за ${allowSpaces ? 60 : 40} сімвалаў`;
    }
    if (hasDigits && tooShort) {
      return `${negLabel} змяшчаць лічбы і павінна змяшчаць мінімум 2 літары`;
    }
    if (hasDigits) {
      return `${negLabel} змяшчаць лічбы`;
    }
    if (hasOtherInvalidChars && tooShort) {
      return `${label} змяшчаць толькі літары, мінімум 2 літары`;
    }
    if (hasOtherInvalidChars || !allowedCharsRegex.test(trimmed)) {
      return `${label} змяшчаць толькі літары`;
    }
    if (tooShort) {
      return `${label} змяшчаць мінімум 2 літары`;
    }
    return `${label} змяшчаць толькі літары`;
  }

  const isLastName = kind === 'lastName';
  const subject = isLastName ? 'Фамилия' : kind === 'patronymic' ? 'Отчество' : 'Имя';
  const must = isLastName ? 'должна' : 'должно';
  const verbContains = 'содержать';

  if (trimmed.length > (allowSpaces ? 60 : 40)) {
    return `${subject} ${must} быть не длиннее ${allowSpaces ? 60 : 40} символов`;
  }
  if (hasDigits && tooShort) {
    return `${subject} не ${must} ${verbContains} цифры и ${must} ${verbContains} минимум 2 буквы`;
  }
  if (hasDigits) {
    return `${subject} не ${must} ${verbContains} цифры`;
  }
  if (hasOtherInvalidChars && tooShort) {
    return `${subject} ${must} ${verbContains} только буквы и минимум 2 буквы`;
  }
  if (hasOtherInvalidChars || !allowedCharsRegex.test(trimmed)) {
    return `${subject} ${must} ${verbContains} только буквы`;
  }
  if (tooShort) {
    return `${subject} ${must} ${verbContains} минимум 2 буквы`;
  }
  return `${subject} ${must} ${verbContains} только буквы`;
}

const ALLOWED_EMAIL_TLDS = new Set([
  'by',
  'ru',
  'com',
  'net',
  'org',
  'info',
  'biz',
  'edu',
  'gov',
  'int',
  'mil',
  'bel',
  'ua',
  'kz',
  'uz',
  'az',
  'am',
  'ge',
  'md',
  'kg',
  'tj',
  'tm',
  'pl',
  'lt',
  'lv',
  'ee',
  'de',
  'fr',
  'uk',
  'us',
  'ca',
  'au',
  'nz',
  'eu',
  'ch',
  'at',
  'nl',
  'be',
  'it',
  'es',
  'pt',
  'se',
  'no',
  'fi',
  'dk',
  'cz',
  'sk',
  'hu',
  'ro',
  'bg',
  'gr',
  'tr',
  'il',
  'jp',
  'cn',
  'kr',
  'in',
  'br',
  'mx',
  'ar',
  'cl',
  'za',
  'ae',
  'sa',
  'sg',
  'hk',
  'tw',
  'io',
  'me',
  'tv',
  'cc',
  'co',
  'pro',
  'name',
  'online',
  'site',
  'club',
  'app',
  'dev',
  'tech',
  'store',
  'shop',
  'xyz',
  'mail',
  'email',
  'su',
  'cloud',
  'space',
  'live',
  'studio',
  'design',
  'agency',
  'media',
  'news',
  'top',
  'vip',
  'one',
  'world',
  'life',
  'work',
  'center',
  'academy',
  'school',
]);

const DISALLOWED_DUMMY_SLDS = new Set([
  'example',
  'test',
  'testing',
  'fake',
  'invalid',
  'localhost',
  'localdomain',
  'domain',
  'website',
  'none',
  'nomail',
  'noemail',
  'null',
  'void',
  'unknown',
  'asdf',
  'qwerty',
  'sample',
  'demo',
  'nonexistent',
  'no',
]);

const KNOWN_BAD_OR_TYPO_DOMAINS = new Set([
  'gmal.com',
  'gmial.com',
  'gmaill.com',
  'gmai.com',
  'gmail.con',
  'gmail.cm',
  'gmail.co',
  'gmail.cmo',
  'gmail.om',
  'gmail.ru',
  'gmail.by',
  'yandex.con',
  'yandex.cm',
  'yandx.ru',
  'ya.con',
  'mail.con',
  'mail.cm',
  'mai.ru',
  'bk.con',
  'list.con',
  'inbox.con',
  'outlook.con',
  'hotmail.con',
  'icloud.con',
  'yaho.com',
  'yahooo.com',
  'yahoo.con',
  'tut.byy',
  'publib.byy',
  'rambler.con',
]);

export function validateEmailDomain(
  domainPart: string,
  lang: Language
): string | null {
  const normalized = domainPart.trim().toLowerCase();
  const labels = normalized.split('.');
  if (labels.length < 2 || labels.some((label) => !label)) {
    return lang === 'be'
      ? 'Дамен пасля @ павінен быць на лацініцы і раздзяляцца кропкай'
      : 'Домен после @ должен быть на латинице и разделяться только точкой';
  }

  const tld = labels[labels.length - 1];
  const sld = labels[labels.length - 2];

  if (!ALLOWED_EMAIL_TLDS.has(tld)) {
    return lang === 'be'
      ? `Даменнай зоны «.${tld}» не існуе або яна недапушчальная`
      : `Доменной зоны «.${tld}» не существует или она недопустима`;
  }

  if (
    KNOWN_BAD_OR_TYPO_DOMAINS.has(normalized) ||
    DISALLOWED_DUMMY_SLDS.has(sld) ||
    sld.length < 2 ||
    /^\d+$/.test(sld) ||
    labels.some((label) => label.includes('--'))
  ) {
    return lang === 'be'
      ? `Паштовы дамен «${normalized}» не існуе або недапушчальны`
      : `Почтовый домен «${normalized}» не существует или недопустим`;
  }

  return null;
}

export function validateEmailStrict(
  rawEmail: string,
  lang: Language
): string | null {
  const email = rawEmail.trim();
  if (!email) {
    return lang === 'be'
      ? 'Увядзіце адрас электроннай пошты'
      : 'Введите адрес электронной почты';
  }
  if (/[^\x20-\x7E]/.test(email)) {
    return lang === 'be'
      ? 'E-mail павінен уводзіцца толькі лацінскімі літарамі'
      : 'E-mail должен вводиться только латинскими буквами';
  }
  if (/\s/.test(email)) {
    return lang === 'be'
      ? 'E-mail не павінен змяшчаць прабелы'
      : 'E-mail не должен содержать пробелы';
  }
  const parts = email.split('@');
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    return lang === 'be'
      ? 'Укажыце карэктны адрас электроннай пошты са знакам @'
      : 'Укажите корректный адрес электронной почты со знаком @';
  }
  const [localPart, domainPart] = parts;
  if (localPart.includes('..') || !ASCII_LOCAL_PART_REGEX.test(localPart)) {
    return lang === 'be'
      ? 'Імя пошты да @ павінна складацца з лацінскіх літар, лічбаў і знакаў . _ -'
      : 'Имя почты до @ должно состоять из латинских букв, цифр и символов . _ -';
  }
  if (
    !domainPart.includes('.') ||
    /[,;:_/\\]/.test(domainPart) ||
    !ASCII_DOMAIN_REGEX.test(domainPart)
  ) {
    return lang === 'be'
      ? 'Дамен пасля @ павінен быць на лацініцы і раздзяляцца толькі кропкай'
      : 'Домен после @ должен быть на латинице и разделяться только точкой';
  }
  return validateEmailDomain(domainPart, lang);
}

export function validateMessageText(
  rawMessage: string,
  lang: Language
): string | null {
  const trimmedMsg = rawMessage.trim();
  if (!trimmedMsg) {
    return lang === 'be' ? 'Увядзіце паведамленне' : 'Введите сообщение';
  }
  if (trimmedMsg.length < 10) {
    return lang === 'be'
      ? 'Паведамленне павінна змяшчаць не менш за 10 сімвалаў'
      : 'Сообщение должно содержать не менее 10 символов';
  }
  if (trimmedMsg.length > 1000) {
    return lang === 'be'
      ? 'Паведамленне не павінна перавышаць 1000 сімвалаў'
      : 'Сообщение не должно превышать 1000 символов';
  }
  return null;
}

export interface PasswordCheckResult {
  minLength: boolean;
  hasLetter: boolean;
  hasDigit: boolean;
  noSpaces: boolean;
  valid: boolean;
}

export function checkPasswordRules(password: string): PasswordCheckResult {
  const minLength = password.length >= 8;
  const hasLetter = /[A-Za-zА-Яа-яЁёІіЎў]/.test(password);
  const hasDigit = /\d/.test(password);
  const noSpaces = !/\s/.test(password);
  return {
    minLength,
    hasLetter,
    hasDigit,
    noSpaces,
    valid: minLength && hasLetter && hasDigit && noSpaces,
  };
}

export function getPasswordValidationError(
  password: string,
  lang: Language
): string | null {
  if (!password) {
    return lang === 'be' ? 'Увядзіце пароль' : 'Введите пароль';
  }
  const rules = checkPasswordRules(password);
  if (rules.valid) return null;

  const failedConditions: string[] = [];
  if (!rules.minLength) {
    failedConditions.push(lang === 'be' ? 'даўжыня ад 8 сімвалаў' : 'длина от 8 символов');
  }
  if (!rules.hasLetter) {
    failedConditions.push(lang === 'be' ? 'наяўнасць літары' : 'наличие буквы');
  }
  if (!rules.hasDigit) {
    failedConditions.push(lang === 'be' ? 'наяўнасць лічбы' : 'наличие цифры');
  }
  if (!rules.noSpaces) {
    failedConditions.push(lang === 'be' ? 'адсутнасць прабелаў' : 'отсутствие пробелов');
  }

  return lang === 'be'
    ? `Не выкананы ўмовы пароля: ${failedConditions.join(', ')}`
    : `Не выполнены условия пароля: ${failedConditions.join(', ')}`;
}

export function formatFullName(parts: {
  lastName: string;
  firstName: string;
  patronymic?: string;
}): string {
  return [parts.lastName.trim(), parts.firstName.trim(), (parts.patronymic ?? '').trim()]
    .filter(Boolean)
    .join(' ');
}

export function getDisplayFirstName(user: {
  firstName?: string;
  fullName?: string;
}): string {
  const firstRaw = (user.firstName ?? '').trim();
  if (firstRaw) {
    return firstRaw.split(/\s+/)[0] ?? '';
  }
  const fullRaw = (user.fullName ?? '').trim();
  if (!fullRaw) return '';
  const parts = fullRaw.split(/\s+/);
  return parts.length >= 2 ? parts[1] : parts[0] ?? '';
}

export function validateContactForm(
  data: { name: string; email: string; message: string; topic?: string },
  lang: Language
): ValidationErrors {
  const errors: ValidationErrors = {};
  const nameErr = validatePersonNamePart(data.name, 'contactName', lang);
  if (nameErr) {
    errors.name = nameErr;
  }
  const emailErr = validateEmailStrict(data.email, lang);
  if (emailErr) {
    errors.email = emailErr;
  }
  if (data.topic !== undefined && !data.topic.trim()) {
    errors.topic =
      lang === 'be' ? 'Абярыце тэматыку звароту' : 'Выберите тематику обращения';
  }
  const msgErr = validateMessageText(data.message, lang);
  if (msgErr) {
    errors.message = msgErr;
  }
  return errors;
}

export function validateRegistrationForm(
  data: {
    lastName: string;
    firstName: string;
    patronymic: string;
    email: string;
    password: string;
  },
  lang: Language
): ValidationErrors {
  const errors: ValidationErrors = {};

  const lastErr = validatePersonNamePart(data.lastName, 'lastName', lang);
  if (lastErr) errors.lastName = lastErr;

  const firstErr = validatePersonNamePart(data.firstName, 'firstName', lang);
  if (firstErr) errors.firstName = firstErr;

  const patErr = validatePersonNamePart(data.patronymic, 'patronymic', lang);
  if (patErr) errors.patronymic = patErr;

  const emailErr = validateEmailStrict(data.email, lang);
  if (emailErr) errors.email = emailErr;

  const pwErr = getPasswordValidationError(data.password, lang);
  if (pwErr) errors.password = pwErr;

  return errors;
}

export function validateProfileEditForm(
  data: {
    lastName: string;
    firstName: string;
    patronymic: string;
    email: string;
  },
  lang: Language
): ValidationErrors {
  const errors: ValidationErrors = {};

  const lastErr = validatePersonNamePart(data.lastName, 'lastName', lang);
  if (lastErr) errors.lastName = lastErr;

  const firstErr = validatePersonNamePart(data.firstName, 'firstName', lang);
  if (firstErr) errors.firstName = firstErr;

  const patErr = validatePersonNamePart(data.patronymic, 'patronymic', lang);
  if (patErr) errors.patronymic = patErr;

  const emailErr = validateEmailStrict(data.email, lang);
  if (emailErr) errors.email = emailErr;

  return errors;
}

export function validateLoginForm(
  data: { email: string; password: string },
  lang: Language
): ValidationErrors {
  const errors: ValidationErrors = {};
  const emailErr = validateEmailStrict(data.email, lang);
  if (emailErr) {
    errors.email = emailErr;
  }
  if (data.password.trim().length < 1) {
    errors.password = lang === 'be' ? 'Увядзіце пароль' : 'Введите пароль';
  }
  return errors;
}

export function hashPasswordSimple(password: string): string {
  let hash = 2166136261;
  for (let i = 0; i < password.length; i += 1) {
    hash ^= password.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16);
}
