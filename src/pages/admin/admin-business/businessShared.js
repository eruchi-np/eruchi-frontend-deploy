// Shared business form values: categories, empty forms, dates, and ward checks.

import { getMaxWards } from '../../../utils/municipalityData';

export const NAVY = "#1B2A4A";
export const MAX_POSTERS = 5;

export const nepalYmd = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(date);

export const last7NepalDaysRange = () => {
  const to = nepalYmd();
  const fromDate = new Date(Date.now() - 6 * 24 * 60 * 60 * 1000);
  return { from: nepalYmd(fromDate), to };
};

// ─── Constants ───────────────────────────────────────────────────────────────

export const DAYS_OF_WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const CATEGORIES = [
  'Cafe, coffee shop, chiya pasal or bakery',
  'Cinema',
  'eCommerce',
  'Food from a social media seller',
  'Gym, fitness',
  'Handmade goods from a social media seller',
  'Restaurants',
  'Salon, barber or spa',
  'Sports entertainment',
  'Other',
];

export const TRIGGER_OPTIONS = [
  { value: 'every_redemption', label: 'Every redemption of this voucher' },
  { value: 'days_after_redemption', label: 'X days after redeeming this voucher' },
];

export const EMPTY_FEEDBACK_SURVEY_ROW = {
  survey: '',
  trigger: 'every_redemption',
  triggerValue: '',
  active: true,
};

export const generatePassword = () => {
  const chars = 'ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$';
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

// ─── Empty form states ────────────────────────────────────────────────────────

export const EMPTY_PRICE_LIST_ROW = {
  name: '',
  originalPrice: '',
  afterDiscount: '',
};

export const EMPTY_VOUCHER_FORM = {
  title: '',
  description: '',
  discountType: 'percentage',
  discountValue: '',
  creditsRequired: '',
  approxValue: '',
  priceList: [],
  expiryDays: '',
  availableDays: [],
  availableOpeningTime: '',
  availableClosingTime: '',
  perUserMonthlyLimit: '5',
  totalStock: '',
  validUntil: '',
  imageUrl: '',
  feedbackSurveys: [],
  publicSurveys: [],
  isSplitCost: false,
  voucherPrice: '',
  merchantShareOfPrice: '',
  eruchiShareOfPrice: '',
  currency: 'ruchi_credits',
  goldKind: 'cashout',
  payoutRupees: '',
  monthlyStock: '',
};

export const SPLIT_PURCHASE_COOLDOWN_DAYS = 15;

/** Prefill eRuchi share so merchant + eRuchi = discount (admin may edit after). */
export const prefillEruchiShare = (discountValue, merchantShareOfPrice) => {
  const discount = Number(discountValue);
  const merchant = Number(merchantShareOfPrice);
  if (!Number.isFinite(discount) || !Number.isFinite(merchant)) return '';
  const eruchi = Math.round((discount - merchant) * 100) / 100;
  return String(eruchi);
};

export const sharesSumOk = (merchantShareOfPrice, eruchiShareOfPrice, discountValue) => {
  const merchant = Number(merchantShareOfPrice);
  const eruchi = Number(eruchiShareOfPrice);
  const discount = Number(discountValue);
  if (![merchant, eruchi, discount].every(Number.isFinite)) return false;
  return Math.abs(merchant + eruchi - discount) < 1e-6;
};

export const toDateInput = (value) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return nepalYmd(date);
};

export const idOf = (value) => {
  if (!value) return '';
  if (typeof value === 'object') return String(value._id || '');
  return String(value);
};

export const formFromOffer = (offer) => ({
  title: offer.title || '',
  description: offer.description || '',
  discountType: offer.discountType || 'percentage',
  discountValue: offer.discountValue ?? '',
  creditsRequired: offer.creditsRequired ?? '',
  approxValue: offer.approxValue ?? '',
  priceList: (offer.priceList || []).map((row) => ({
    name: row.name || '',
    originalPrice: row.originalPrice || '',
    afterDiscount: row.afterDiscount || '',
  })),
  expiryDays: offer.expiryDays ?? '',
  availableDays: Array.isArray(offer.availableDays) ? [...offer.availableDays] : [],
  availableOpeningTime: offer.availableHours?.open || '',
  availableClosingTime: offer.availableHours?.close || '',
  perUserMonthlyLimit: offer.perUserMonthlyLimit ?? '',
  totalStock: offer.totalStock ?? '',
  validUntil: toDateInput(offer.validUntil),
  imageUrl: offer.imageUrl || '',
  feedbackSurveys: (offer.feedbackSurveys || []).map((row) => ({
    survey: idOf(row.survey),
    trigger: row.trigger || 'every_redemption',
    triggerValue: row.triggerValue ?? '',
    active: row.active !== false,
  })),
  publicSurveys: (offer.publicSurveys || []).map(idOf),
  isSplitCost: Boolean(offer.isSplitCost),
  voucherPrice: offer.voucherPrice ?? '',
  merchantShareOfPrice: offer.merchantShareOfPrice ?? '',
  eruchiShareOfPrice: offer.eruchiShareOfPrice ?? '',
  currency: offer.currency || 'ruchi_credits',
  monthlyStock: offer.monthlyStock ?? '',
});

export const EMPTY_BUSINESS_FORM = {
  name: '',
  brandName: '',
  email: '',
  password: '',
  phone: '',
  address: '',
  category: '',
  categories: [],
  description: '',
  contactName: '',
  contactDesignation: '',
  contactPhone: '',
  operatingDays: [],
  openingTime: '',
  closingTime: '',
  instagram: '',
  website: '',
  googleMapsUrl: '',
  municipality: '',
  wardNumber: '',
  isVerified: false,
  searchKeywords: [],
};

export const placeError = (municipality, wardNumber) => {
  const name = String(municipality || '').trim();
  if (!name) return 'Municipality is required';
  const maxWards = getMaxWards(name);
  if (!maxWards) return 'Choose a municipality from the list';
  const ward = Number(wardNumber);
  if (!Number.isInteger(ward) || ward < 1) return 'Ward number is required';
  if (ward > maxWards) return `This municipality only has ${maxWards} wards`;
  return '';
};

export const VOUCHER_STATUSES = ['active', 'used', 'expired', 'cancelled'];

export const BUSINESS_PAGE_SIZE = 20;
