export const GOLD_SECTIONS = [
  { kind: "credits", title: "Ruchi Credits", copy: "Trade in Ruchi Gold for Ruchi Credits." },
  { kind: "cashout", title: "Cashout" },
  { kind: "topup", title: "Mobile balance top-up" },
  { kind: "voucher", title: "Vouchers" },
];

const KINDS = new Set(GOLD_SECTIONS.map((section) => section.kind));

/** Gold offers keep their price in creditsRequired, in the offer's own currency. */
export const goldPrice = (offer) => Number(offer?.creditsRequired) || 0;

export function groupGoldOffers(offers = []) {
  const byKind = new Map();
  for (const offer of offers) {
    const kind = KINDS.has(offer?.goldKind) ? offer.goldKind : "voucher";
    if (!byKind.has(kind)) byKind.set(kind, []);
    byKind.get(kind).push(offer);
  }
  return GOLD_SECTIONS.filter((section) => byKind.has(section.kind)).map((section) => ({
    ...section,
    offers: byKind.get(section.kind).sort((a, b) => goldPrice(a) - goldPrice(b)),
  }));
}
