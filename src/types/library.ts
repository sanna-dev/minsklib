export type Language = 'ru' | 'be';

export type PageId =
  | 'home'
  | 'central'
  | 'branches'
  | 'events'
  | 'news'
  | 'services'
  | 'books'
  | 'contacts'
  | 'profile';

export type WeekdayKey = 'mon' | 'tue' | 'wed' | 'thu' | 'fri' | 'sat' | 'sun';

export type AgeRating = '0+' | '6+' | '12+' | '16+' | '18+';

export interface LocalizedText {
  ru: string;
  be: string;
}

export interface Branch {
  id: string;
  isCentral: boolean;
  code: string;
  name: LocalizedText;
  district: LocalizedText;
  address: LocalizedText;
  hours: LocalizedText;
  phone: string;
  email: string;
  metro: LocalizedText;
  bus: string;
  trolleybus: string;
  tram: string;
  stopName: LocalizedText;
  lat: number;
  lng: number;
  mapX: number;
  mapY: number;
  departments?: LocalizedText[];
}

export interface LibraryEvent {
  id: string;
  title: LocalizedText;
  dateLabel: LocalizedText;
  isoDate: string;
  weekday: WeekdayKey;
  time: string;
  branchId: string;
  age: AgeRating;
  category: LocalizedText;
  summary: LocalizedText;
  description: LocalizedText;
  image: string;
  seatsTotal: number;
}

export interface NewsItem {
  id: string;
  title: LocalizedText;
  date: string;
  category: LocalizedText;
  featured: boolean;
  summary: LocalizedText;
  content: LocalizedText;
  image: string;
}

export interface BookAvailability {
  branchId: string;
  callNumber: string;
  copiesAvailable: number;
}

export interface Book {
  id: string;
  title: LocalizedText;
  author: LocalizedText;
  genre: LocalizedText;
  year: number;
  publisher: LocalizedText;
  pages: number;
  isbn: string;
  annotation: LocalizedText;
  coverImage: string;
  coverTone: 'emerald' | 'ochre' | 'linen' | 'graphite';
  isNew: boolean;
  availability: BookAvailability[];
}

export interface ServiceItem {
  id: string;
  type: 'free' | 'paid';
  category?: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
  price?: LocalizedText;
}

export interface BookReservation {
  bookId: string;
  branchId: string;
  callNumber: string;
  reservedAt: string;
  pickupUntil: string;
  pickupUntilIso?: string;
}

export interface UserProfile {
  id: string;
  lastName: string;
  firstName: string;
  patronymic: string;
  fullName: string;
  email: string;
  avatarDataUrl?: string;
  cardNumber: string;
  passwordHash: string;
  favoriteBookIds: string[];
  reservedBooks: BookReservation[];
  registeredEventIds: string[];
}

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

export type TranslationMap = Record<string, LocalizedText>;
