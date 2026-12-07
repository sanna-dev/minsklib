import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  checkPasswordRules,
  filterBooks,
  filterBranches,
  filterEvents,
  filterValidReservations,
  formatBranchAddressAfterCity,
  formatBranchAddressWithDistrict,
  formatBranchHoursGroups,
  formatBranchHoursLines,
  formatBranchPhones,
  formatDateRu,
  formatFullName,
  formatPickupDeadline,
  getDisplayFirstName,
  getPasswordValidationError,
  getReservationDeadlineStatus,
  getUniqueEventDates,
  validateContactForm,
  validateEmailStrict,
  validatePersonNamePart,
  validateProfileEditForm,
  validateRegistrationForm,
} from './filters';
import { parseBooksXml, parseBranchesXml, parseEventsXml } from './xmlParsers';

const dataDir = path.resolve(process.cwd(), 'public', 'data');
const books = parseBooksXml(fs.readFileSync(path.join(dataDir, 'books.xml'), 'utf8'));
const branches = parseBranchesXml(fs.readFileSync(path.join(dataDir, 'branches.xml'), 'utf8'));
const events = parseEventsXml(fs.readFileSync(path.join(dataDir, 'events.xml'), 'utf8'));

test('filterBooks filters by live query, genre, and author in RU and BE', () => {
  const byQuery = filterBooks(books, { query: 'Мартинович', genre: 'all', author: 'all' }, 'ru');
  assert.ok(byQuery.length >= 3);

  const byBeQueryAuthor = filterBooks(books, { query: 'Марціновіч', genre: 'all', author: 'all' }, 'be');
  assert.ok(byBeQueryAuthor.length >= 3);

  const byBeQuery = filterBooks(books, { query: 'Чарняўскі', genre: 'all', author: 'all' }, 'be');
  assert.ok(byBeQuery.length >= 2);
  assert.equal(byBeQuery[0].id, 'book-2');

  const byGenre = filterBooks(books, { query: '', genre: 'Дзіцячая літаратура', author: 'all' }, 'be');
  assert.ok(byGenre.length >= 10);

  const byAuthorExact = filterBooks(books, { query: '', genre: 'all', author: 'Алесь Комаровский' }, 'ru');
  assert.ok(byAuthorExact.length >= 2);
});

test('filterEvents filters by isoDate, weekday, branch, and age rating including January 2027', () => {
  const dec3 = filterEvents(events, { weekday: 'all', isoDate: '2026-12-03', branchId: 'all', age: 'all' });
  assert.equal(dec3.length, 3);

  const jan20 = filterEvents(events, { weekday: 'all', isoDate: '2027-01-20', branchId: 'all', age: 'all' });
  assert.equal(jan20.length, 3);

  const kidsEvents = filterEvents(events, { weekday: 'all', isoDate: 'all', branchId: 'all', age: '0+' });
  assert.ok(kidsEvents.length >= 4);

  const uniqueDates = getUniqueEventDates(events, 'ru');
  assert.ok(uniqueDates.length >= 30);
  assert.equal(uniqueDates[0].isoDate, '2026-11-28');
  assert.equal(uniqueDates[uniqueDates.length - 1].isoDate, '2027-01-31');
  assert.ok(uniqueDates.some((d) => d.isoDate.startsWith('2027-01') && d.count >= 2));

  const laterEvents = filterEvents(events, { weekday: 'all', period: 'later', branchId: 'all', age: 'all' });
  assert.ok(laterEvents.length >= 40);
  const weekendEvents = filterEvents(events, { weekday: 'all', period: 'weekend', branchId: 'all', age: 'all' });
  assert.ok(weekendEvents.length >= 15);

  const multiDateEvents = filterEvents(events, {
    weekday: 'all',
    isoDates: ['2026-12-03', '2027-01-20'],
    branchId: 'all',
    age: 'all',
  });
  assert.equal(multiDateEvents.length, 6);

  const allFromEmptyMulti = filterEvents(events, {
    weekday: 'all',
    isoDates: [],
    branchId: 'all',
    age: 'all',
  });
  assert.equal(allFromEmptyMulti.length, events.length);
});

test('filterBranches finds branches by street, name, or district', () => {
  const found = filterBranches(branches, { query: 'Хоружей', district: 'all' }, 'ru');
  assert.equal(found.length, 1);
  assert.equal(found[0].id, 'central');

  const frunz = filterBranches(branches, { query: '', district: 'Фрунзенский район' }, 'ru');
  assert.equal(frunz.length, 2);
});

test('validateContactForm, validateRegistrationForm, strict email, and address helpers work strictly', () => {
  const badContact = validateContactForm({ name: 'А1', email: 'bad', message: 'hi' }, 'ru');
  assert.ok(badContact.name);
  assert.ok(badContact.email);
  assert.ok(badContact.message);

  // Strict email rules: no Cyrillic, dot separator required in domain, no commas, valid existing domain/TLD
  assert.ok(validateEmailStrict('анна@gmail.com', 'ru'));
  assert.ok(validateEmailStrict('anna@почта.бел', 'ru'));
  assert.ok(validateEmailStrict('anna@gmail,com', 'ru'));
  assert.ok(validateEmailStrict('anna@gmail', 'ru'));
  assert.ok(validateEmailStrict('anna@gmail.commmm', 'ru'));
  assert.ok(validateEmailStrict('anna@gmal.com', 'ru'));
  assert.ok(validateEmailStrict('anna@example.com', 'ru'));
  assert.ok(validateEmailStrict('anna@test.xyz99', 'ru'));
  assert.equal(validateEmailStrict('anna.seniuta@publib.by', 'ru'), null);
  assert.equal(validateEmailStrict('reader_2026@gmail.com', 'be'), null);

  const goodContact = validateContactForm(
    { name: 'Анна', email: 'anna@publib.by', topic: 'schedule', message: 'Подскажите график работы на праздники.' },
    'ru'
  );
  assert.deepEqual(goodContact, {});

  assert.equal(checkPasswordRules('short1').valid, false);
  assert.equal(checkPasswordRules('onlyletters').valid, false);
  assert.equal(checkPasswordRules('12345678').valid, false);
  assert.equal(checkPasswordRules('Minsk2026').valid, true);

  const badReg = validateRegistrationForm(
    { lastName: '1', firstName: 'А', patronymic: '', email: '', password: '' },
    'ru'
  );
  assert.ok(badReg.lastName.includes('цифры') && badReg.lastName.includes('минимум 2 буквы'));
  assert.ok(badReg.firstName.includes('минимум 2 буквы') && !badReg.firstName.includes('цифры'));
  assert.equal(badReg.patronymic, 'Введите отчество');
  assert.equal(badReg.email, 'Введите адрес электронной почты');
  assert.equal(badReg.password, 'Введите пароль');

  const digitOnlyPatronymic = validatePersonNamePart('Сергеевич1', 'patronymic', 'ru');
  assert.ok(digitOnlyPatronymic && digitOnlyPatronymic.includes('цифры') && !digitOnlyPatronymic.includes('минимум 2'));
  assert.equal(validatePersonNamePart('', 'lastName', 'be'), 'Увядзіце прозвішча');

  const goodReg = validateRegistrationForm(
    { lastName: 'Сенюта', firstName: 'Анна', patronymic: 'Сергеевна', email: 'anna@minsk.by', password: 'Minsk2026' },
    'ru'
  );
  assert.deepEqual(goodReg, {});
  assert.equal(
    formatFullName({ lastName: 'Сенюта', firstName: 'Анна', patronymic: 'Сергеевна' }),
    'Сенюта Анна Сергеевна'
  );

  const badEdit = validateProfileEditForm(
    { lastName: 'С', firstName: 'Анна', patronymic: '', email: 'wrong' },
    'be'
  );
  assert.ok(badEdit.lastName);
  assert.ok(badEdit.patronymic);
  assert.ok(badEdit.email);

  assert.equal(formatDateRu('2026-11-28'), '28.11.2026');
  assert.equal(formatDateRu('2026-01-05'), '05.01.2026');
  assert.equal(
    getDisplayFirstName({ firstName: 'Анна Игоревна Сенюта', fullName: 'Сенюта Анна Игоревна' }),
    'Анна'
  );
  assert.equal(
    getDisplayFirstName({ firstName: 'Анна', fullName: 'Сенюта Анна Игоревна' }),
    'Анна'
  );
  assert.equal(
    getDisplayFirstName({ firstName: '', fullName: 'Сенюта Анна Игоревна' }),
    'Анна'
  );
  assert.equal(
    formatBranchAddressWithDistrict(
      '220123, г. Минск, ул. Веры Хоружей, д. 16',
      'Советский район'
    ),
    '220123, Советский район, г. Минск, ул. Веры Хоружей, д. 16'
  );
  assert.equal(
    formatBranchAddressAfterCity(
      '220123, г. Минск, ул. Веры Хоружей, д. 16',
      'Советский район'
    ),
    '220123, г. Минск, Советский район, ул. Веры Хоружей, д. 16'
  );
});

test('specific password validation messages, reservation expiry tracking, and branch formatting helpers', () => {
  const shortOnly = getPasswordValidationError('abc', 'ru');
  assert.ok(shortOnly && shortOnly.includes('длина от 8 символов') && shortOnly.includes('наличие цифры'));
  assert.equal(shortOnly.includes('не хватает'), false);

  const withSpaces = getPasswordValidationError('Minsk 2026', 'ru');
  assert.ok(withSpaces && withSpaces.includes('отсутствие пробелов'));

  const noDigitsBe = getPasswordValidationError('biblioteka', 'be');
  assert.ok(noDigitsBe && noDigitsBe.includes('наяўнасць лічбы'));
  assert.equal(noDigitsBe.includes('не хапае'), false);
  assert.equal(getPasswordValidationError('Minsk2026', 'ru'), null);

  const emailErr = validateEmailStrict('bad', 'ru');
  assert.ok(emailErr && !emailErr.includes('например') && !emailErr.includes('gmail'));

  const now = new Date(2026, 11, 5); // 2026-12-05
  const deadline = formatPickupDeadline('ru', 3, now);
  assert.equal(deadline.pickupUntilIso, '2026-12-08');

  const todayExpiry = getReservationDeadlineStatus(
    { pickupUntil: '05.12.2026', pickupUntilIso: '2026-12-05' },
    now
  );
  assert.equal(todayExpiry.isExpired, false);
  assert.equal(todayExpiry.daysRemaining, 0);
  assert.equal(todayExpiry.isExpiringSoon, true);

  const tomorrowExpiry = getReservationDeadlineStatus(
    { pickupUntil: '06.12.2026', pickupUntilIso: '2026-12-06' },
    now
  );
  assert.equal(tomorrowExpiry.isExpired, false);
  assert.equal(tomorrowExpiry.daysRemaining, 1);
  assert.equal(tomorrowExpiry.isExpiringSoon, true);

  const validRes = getReservationDeadlineStatus(
    { pickupUntil: '08.12.2026', pickupUntilIso: '2026-12-08' },
    now
  );
  assert.equal(validRes.isExpired, false);
  assert.equal(validRes.isExpiringSoon, false);

  const { active, expired } = filterValidReservations(
    [
      {
        bookId: 'book-1',
        branchId: 'central',
        callNumber: 'Б 1',
        reservedAt: '01.12.2026',
        pickupUntil: '04.12.2026',
        pickupUntilIso: '2026-12-04',
      },
      {
        bookId: 'book-2',
        branchId: 'central',
        callNumber: 'Б 2',
        reservedAt: '04.12.2026',
        pickupUntil: '07.12.2026',
        pickupUntilIso: '2026-12-07',
      },
    ],
    now
  );
  assert.equal(expired.length, 1);
  assert.equal(expired[0].bookId, 'book-1');
  assert.equal(active.length, 1);
  assert.equal(active[0].bookId, 'book-2');

  const phonesBe = formatBranchPhones(
    '+375 (17) 243-44-32 (абонемент) | +375 (17) 242-70-30 (читальный зал)',
    'be'
  );
  assert.deepEqual(phonesBe, [
    '+375 (17) 243-44-32 – абанемент',
    '+375 (17) 242-70-30 – чытальная зала',
  ]);

  const hourLines = formatBranchHoursLines(
    'Пн–Пт 09:00–20:00, Сб–Вс 10:00–18:00; Лето: Пн–Пт 11:00–19:00, Сб 10:00–18:00; Сан. день – 3-й четверг'
  );
  assert.deepEqual(hourLines, [
    'Пн–Пт 09:00–20:00',
    'Сб–Вс 10:00–18:00',
    'Лето:',
    'Пн–Пт 11:00–19:00',
    'Сб 10:00–18:00',
    'Сан. день – 3-й четверг',
  ]);

  const hourGroups = formatBranchHoursGroups(
    'Зимний режим (01.09–31.05): Пн–Пт 09:00–20:00, Сб–Вс 10:00–18:00; Летний режим (01.06–31.08): Пн–Пт 11:00–19:00, Сб 10:00–18:00, Вс – выходной; Санитарный день – 3-й четверг месяца'
  );
  assert.equal(hourGroups.length, 3);
  assert.equal(hourGroups[0].heading, 'Зимний режим (01.09–31.05):');
  assert.equal(hourGroups[0].lines.length, 2);
  assert.equal(hourGroups[1].heading, 'Летний режим (01.06–31.08):');
  assert.equal(hourGroups[1].lines.length, 3);
  assert.deepEqual(hourGroups[2].lines, ['Санитарный день – 3-й четверг месяца']);

  assert.deepEqual(
    formatBranchHoursLines('Вт–Пт: 10:00–19:00; Сб–Вс: 10:00–18:00; Пн – выходной'),
    ['Вт–Пт 10:00–19:00', 'Сб–Вс 10:00–18:00', 'Пн – выходной']
  );
});
