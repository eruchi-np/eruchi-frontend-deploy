import { voucherAPI } from "../services/api";

/** Load one shop offer by id so goal Buy can open the redeem modal. */
export async function fetchOfferById(offerId) {
  if (!offerId) return null;
  const offersRes = await voucherAPI.getOffers({ all: 1, skipErrorToast: true });
  const responseData = offersRes.data?.data || offersRes.data;
  const list = Array.isArray(responseData) ? responseData : [];
  return list.find((item) => String(item._id) === String(offerId)) || null;
}

/** Apply getGoal payload into local goal / ended (and optional slot fields). */
export function applyGoalPayload(payload, setters) {
  const data = payload || {};
  setters.setGoal?.(data.goal || null);
  setters.setEnded?.(data.ended || null);
  if (setters.setSlotOpen) setters.setSlotOpen(data.slotOpen !== false);
  if (setters.setSlotAt) setters.setSlotAt(data.slotAt || null);
  if (setters.setNextDiscountPercent) {
    setters.setNextDiscountPercent(Number(data.nextDiscountPercent) || 15);
  }
}

export async function refreshGoalState(setters) {
  const goalRes = await voucherAPI.getGoal({ skipErrorToast: true, skipAuthRedirect: true });
  applyGoalPayload(goalRes.data, setters);
  return goalRes.data;
}
