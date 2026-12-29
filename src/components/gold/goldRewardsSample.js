// Design sample rows for the dev-only ?preview=catalog view. Real rewards come from admin-created Gold vouchers.
const row = (id, goldKind, title, creditsRequired, extra = {}) => ({
  _id: `sample-${id}`,
  currency: "ruchi_gold",
  goldKind,
  title,
  creditsRequired,
  ...extra,
});

export const GOLD_REWARDS_SAMPLE = [
  row("c1", "credits", "250 Ruchi Credits", 5),
  row("c2", "credits", "500 Ruchi Credits", 10),
  row("c3", "credits", "1,000 Ruchi Credits", 20),
  row("c4", "credits", "2,500 Ruchi Credits", 50),
  row("m1", "cashout", "Rs. 100", 10, { payoutRupees: 100 }),
  row("m2", "cashout", "Rs. 150", 15, { payoutRupees: 150 }),
  row("m3", "cashout", "Rs. 300", 30, { payoutRupees: 300 }),
  row("m4", "cashout", "Rs. 500", 50, { payoutRupees: 500 }),
  row("m5", "cashout", "Rs. 1,000", 100, { payoutRupees: 1000 }),
  row("t1", "topup", "Rs. 70", 7, { payoutRupees: 70 }),
  row("t2", "topup", "Rs. 120", 12, { payoutRupees: 120 }),
  row("t3", "topup", "Rs. 200", 20, { payoutRupees: 200 }),
  row("t4", "topup", "Rs. 500", 50, { payoutRupees: 500 }),
  row("v1", "voucher", "50% off a dinner for two", 60, { business: { name: "Sample restaurant" } }),
];
