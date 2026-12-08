import { matchesRelatedSearch } from "./searchGroups";

const nepalMonthKey = (date = new Date()) =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kathmandu',
    year: 'numeric',
    month: '2-digit',
  }).format(date).slice(0, 7);

export function getOfferStock(offer) {
  if (offer?.monthlyStock !== null && offer?.monthlyStock !== undefined) {
    const key = nepalMonthKey();
    const currentLog = (offer.monthlyRedemptionLog || []).find(
      (entry) => entry && entry.monthKey === key
    );
    return {
      remaining: Math.max(0, offer.monthlyStock - (currentLog ? currentLog.count : 0)),
      isMonthly: true,
    };
  }
  if (offer.totalStock !== null && offer.totalStock !== undefined) {
    return {
      remaining: Math.max(0, offer.totalStock - (offer.totalRedeemed || 0)),
      isMonthly: false,
    };
  }
  return null;
}

export function isOfferAvailable(offer) {
  if (!offer) return false;
  if (offer.status && offer.status !== "active") return false;
  if (offer.validUntil && new Date(offer.validUntil) < new Date()) return false;
  const stock = getOfferStock(offer);
  if (stock !== null && stock.remaining <= 0) return false;
  return true;
}

export function merchantKey(offer) {
  return String(
    offer.business?._id ||
      offer.business?.id ||
      offer.business ||
      offer._id
  );
}

export function paginateByMerchant(items, pageSize, getOffer = (item) => item) {
  const groups = [];
  const indexByKey = new Map();

  items.forEach((item) => {
    const key = merchantKey(getOffer(item));
    if (!indexByKey.has(key)) {
      indexByKey.set(key, groups.length);
      groups.push([]);
    }
    groups[indexByKey.get(key)].push(item);
  });

  const pages = [];
  let current = [];
  let count = 0;

  groups.forEach((group) => {
    if (current.length && count + group.length > pageSize) {
      pages.push(current);
      current = [];
      count = 0;
    }
    current.push(...group);
    count += group.length;
  });

  if (current.length) pages.push(current);
  return pages.length ? pages : [[]];
}

function shuffle(list) {
  const items = [...list];
  for (let i = items.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

export function pickDifferentMerchants(offers, limit = 2) {
  const seen = new Set();
  const picked = [];
  for (const offer of offers) {
    const key = merchantKey(offer);
    if (seen.has(key)) continue;
    seen.add(key);
    picked.push(offer);
    if (picked.length >= limit) break;
  }
  return picked;
}

export function matchesOfferSearch(offer, query) {
  if (!query) return true;
  const compact = String(query).toLowerCase().replace(/\s/g, "");
  if (!compact) return true;

  const keywords = Array.isArray(offer.business?.searchKeywords)
    ? offer.business.searchKeywords
    : [];
  const fields = [
    offer.title,
    offer.description,
    offer.business?.brandName,
    offer.business?.name,
    offer.business?.category,
    ...keywords,
  ];
  const haystack = `${fields.filter(Boolean).join(" ")} ${offer.creditsRequired || ""} ${
    offer.discountValue || ""
  }`
    .toLowerCase()
    .replace(/\s/g, "");
  if (haystack.includes(compact)) return true;
  return matchesRelatedSearch(fields, keywords, query);
}

export function pickSuggestedOffers(offers, credits, limit = 2) {
  const available = (offers || []).filter(isOfferAvailable);
  const affordable = shuffle(
    available.filter((offer) => (offer.creditsRequired || 0) <= credits)
  );
  const affordablePicks = pickDifferentMerchants(affordable, limit);

  if (affordablePicks.length > 0) {
    return { mode: "affordable", offers: affordablePicks };
  }

  const almost = available
    .filter((offer) => (offer.creditsRequired || 0) > credits)
    .sort(
      (a, b) =>
        (a.creditsRequired || 0) - credits - ((b.creditsRequired || 0) - credits)
    );

  return { mode: "almost", offers: pickDifferentMerchants(almost, limit) };
}
