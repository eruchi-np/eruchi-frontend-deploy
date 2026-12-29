import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Banknote, Smartphone, Ticket, X } from "lucide-react";
import toast from "react-hot-toast";
import api, { voucherAPI } from "../../services/api";
import skyBg from "../../assets/home/sky.jpg";
import khaltiLogo from "../../assets/gold/khalti-partner.png";
import CurrencyIcon from "../../components/gold/CurrencyIcon";
import { formatAmount } from "../../components/gold/goldFormat";
import { goldPrice, groupGoldOffers } from "../../components/gold/goldSections";
import { GOLD_REWARDS_SAMPLE } from "../../components/gold/goldRewardsSample";
import { useAuth } from "../../context/AuthContext";
import { PILL_NAVY, PILL_SM } from "../../components/onboarding/onboardingStyles";
import { HOME_PAGE, HOME_SKY } from "../../components/homepage/homeShellStyles";

const PAYOUT_KINDS = new Set(["cashout", "topup"]);

const ROW =
  "m-0 box-border flex min-h-[68px] w-full cursor-pointer items-center gap-[14px] border-0 border-t border-solid border-[#e7e7e7] bg-transparent py-[12px] text-left last:border-b last:border-solid last:border-b-[#e7e7e7] focus-visible:[outline:2px_solid_#2563eb] focus-visible:outline-offset-2";

function RowTile({ kind, offer }) {
  if (kind === "credits") return <CurrencyIcon kind="credits" size={32} />;
  if (kind === "cashout") return <Banknote size={24} strokeWidth={1.75} />;
  if (kind === "topup") return <Smartphone size={24} strokeWidth={1.75} />;
  const logo = offer.business?.logo;
  return logo ? <img src={logo} alt="" className="h-full w-full object-cover" /> : <Ticket size={24} strokeWidth={1.75} />;
}

function ComingSoon() {
  return (
    <div className="flex flex-col items-center px-0 pb-[24px] pt-[32px] text-center">
      <CurrencyIcon kind="gold" size={240} labelled className="mb-[6px] block h-auto w-[min(240px,64vw)]" />
      <p className="m-0 text-[28px] font-bold leading-[34px] tracking-[-0.02em] text-[#101a23]">Coming soon.</p>
      <p className="mb-0 mt-[6px] text-[18px] leading-[26px] text-[#787878]">Any guess what they'll be?</p>
    </div>
  );
}

function PayoutSheet({ offer, kind, onClose }) {
  const { user } = useAuth();
  const [step, setStep] = useState("enter"); // enter | confirm | done
  const [destination, setDestination] = useState(user?.phone || "");
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  const price = goldPrice(offer);

  const onContinue = async () => {
    setBusy(true);
    try {
      const res = await voucherAPI.previewGoldDestination(offer._id, destination, {
        skipErrorToast: true,
      });
      setPreview(res.data?.data || res.data);
      setStep("confirm");
    } catch (err) {
      const data = err?.response?.data;
      if (data?.code === "KHALTI_LINKED") {
        toast.error(
          `${data.message} Email ${data.supportEmail || "support@eruchi.com.np"} · WhatsApp ${data.supportWhatsApp || "9841580252"}`,
          { duration: 8000 }
        );
      } else if (data?.code === "GOLD_PAYOUTS_DISABLED") {
        toast("Redeeming Ruchi Gold isn't available yet.", { id: "gold-redeem" });
        onClose();
      } else {
        toast.error(data?.message || "Could not verify that number.");
      }
    } finally {
      setBusy(false);
    }
  };

  const onConfirm = async () => {
    if (!preview?.confirmToken) return;
    setBusy(true);
    try {
      const res = await voucherAPI.redeemGoldPayout(
        {
          offerId: offer._id,
          destination: preview.destinationKey,
          confirmToken: preview.confirmToken,
        },
        { skipErrorToast: true }
      );
      const body = res.data;
      setResult(body);
      setStep("done");
      if (body?.data?.status === "processing") {
        toast(body.message || "Your transaction is processing…");
      } else if (body?.success) {
        toast.success(body.message || "Payout completed.");
      }
    } catch (err) {
      const data = err?.response?.data;
      if (data?.code === "KHALTI_LINKED") {
        toast.error(
          `${data.message} Email ${data.supportEmail || "support@eruchi.com.np"} · WhatsApp ${data.supportWhatsApp || "9841580252"}`,
          { duration: 8000 }
        );
      } else {
        toast.error(data?.message || "Payout failed.");
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl">
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-500">{kind === "topup" ? "Mobile top-up" : "Cashout"}</p>
            <h2 className="text-xl font-semibold text-slate-900">{offer.title}</h2>
            <p className="mt-1 flex items-center gap-1 text-slate-700">
              <CurrencyIcon kind="gold" size={18} />
              {formatAmount(price)} Ruchi Gold
              {preview?.payoutRupees != null ? (
                <span className="text-slate-500"> · Rs. {preview.payoutRupees}</span>
              ) : offer.payoutRupees != null ? (
                <span className="text-slate-500"> · Rs. {offer.payoutRupees}</span>
              ) : null}
            </p>
          </div>
          <button type="button" className="rounded-full p-2 text-slate-500 hover:bg-slate-100" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {step === "enter" ? (
          <div className="space-y-4">
            <label className="block text-sm font-medium text-slate-700">
              Khalti mobile number
              <input
                type="tel"
                inputMode="numeric"
                autoComplete="tel"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 text-base text-slate-900 outline-none focus:border-sky-400"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="98XXXXXXXX"
              />
            </label>
            <button
              type="button"
              disabled={busy || !destination.trim()}
              className="w-full rounded-full bg-[#3399ff] py-3 text-base font-semibold text-white disabled:opacity-50"
              onClick={onContinue}
            >
              {busy ? "Checking…" : "Continue"}
            </button>
          </div>
        ) : null}

        {step === "confirm" && preview ? (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-4 text-slate-800">
              <p className="text-sm text-slate-500">Sending to</p>
              <p className="text-lg font-semibold tracking-wide">{preview.destinationDisplay}</p>
              {preview.khaltiName ? (
                <p className="mt-1 text-sm text-slate-600">Khalti name: {preview.khaltiName}</p>
              ) : null}
            </div>
            {preview.profileMismatch && preview.mismatchWarning ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                {preview.mismatchWarning}
              </p>
            ) : null}
            <button
              type="button"
              disabled={busy}
              className="w-full rounded-full bg-[#3399ff] py-3 text-base font-semibold text-white disabled:opacity-50"
              onClick={onConfirm}
            >
              {busy ? "Sending…" : "Confirm payout"}
            </button>
            <button type="button" className="w-full py-2 text-sm text-slate-600" onClick={() => setStep("enter")} disabled={busy}>
              Edit number
            </button>
          </div>
        ) : null}

        {step === "done" && result ? (
          <div className="space-y-3">
            <p className="text-base text-slate-800">
              {result.data?.status === "processing"
                ? result.message ||
                  "Your transaction is processing, and will be completed within 24 hours. We will keep you updated if there are any errors."
                : result.message || "Done."}
            </p>
            {result.data?.reference ? (
              <p className="text-sm text-slate-500">Reference: {result.data.reference}</p>
            ) : null}
            <button type="button" className="w-full rounded-full bg-slate-900 py-3 font-semibold text-white" onClick={onClose}>
              Close
            </button>
          </div>
        ) : null}
      </div>
    </div>
  );
}

function RewardRow({ kind, offer, onSelect }) {
  const price = goldPrice(offer);
  const merchant = kind === "voucher" ? offer.business?.brandName || offer.business?.name : "";
  return (
    <button
      type="button"
      className={ROW}
      aria-label={`${offer.title}${merchant ? ` at ${merchant}` : ""}, ${formatAmount(price)} Ruchi Gold`}
      onClick={() => onSelect(kind, offer)}
    >
      <span className="flex h-[44px] w-[44px] flex-none items-center justify-center overflow-hidden rounded-[14px] bg-[#f3f4f6] text-[#101a23]">
        <RowTile kind={kind} offer={offer} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[18px] font-bold leading-[24px] tracking-[-0.01em] text-[#101a23]">{offer.title}</span>
        {merchant ? <span className="text-[13px] leading-[18px] text-[#787878]">{merchant}</span> : null}
      </span>
      <span className="box-border flex h-[36px] min-w-[72px] flex-none items-center justify-center gap-[6px] rounded-[18px] border border-solid border-[#efd183] bg-[#fff6dc] pl-[8px] pr-[14px] text-[16px] font-bold tabular-nums text-[#101a23]">
        <CurrencyIcon kind="gold" size={22} />
        {formatAmount(price)}
      </span>
    </button>
  );
}

export default function GoldRewards() {
  const { search } = useLocation();
  const preview = import.meta.env.DEV && new URLSearchParams(search).get("preview") === "catalog";
  const [offers, setOffers] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retryTick, setRetryTick] = useState(0);
  const [sheet, setSheet] = useState(null);
  const [payoutsEnabled, setPayoutsEnabled] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (preview) {
      setOffers(GOLD_REWARDS_SAMPLE);
      setFailed(false);
      setPayoutsEnabled(true);
      return undefined;
    }

    (async () => {
      setOffers(null);
      setFailed(false);
      try {
        const cfg = await api.get("/app/config", { skipErrorToast: true });
        const enabled = Boolean(cfg.data?.data?.goldPayoutsEnabled);
        if (cancelled) return;
        setPayoutsEnabled(enabled);
        if (!enabled) {
          // Prod stays Coming soon until GOLD_PAYOUTS_ENABLED is turned on.
          setOffers([]);
          return;
        }
        const res = await voucherAPI.getGoldOffers({ skipErrorToast: true });
        if (cancelled) return;
        const list = res.data?.data || res.data || [];
        setOffers(Array.isArray(list) ? list : []);
      } catch {
        if (!cancelled) {
          setFailed(true);
          setOffers([]);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [preview, retryTick]);

  const onSelect = (kind, offer) => {
    if (PAYOUT_KINDS.has(kind)) {
      if (!payoutsEnabled) {
        toast("Redeeming Ruchi Gold isn't available yet.", { id: "gold-redeem" });
        return;
      }
      setSheet({ kind, offer });
      return;
    }
    toast("Redeeming Ruchi Gold isn't available yet.", { id: "gold-redeem" });
  };

  const sections = groupGoldOffers(offers || []);
  const live = sections.length > 0;
  const loading = offers === null && !failed;

  return (
    <div className={`${HOME_PAGE} min-h-screen`}>
      <div className="relative h-[240px] overflow-hidden bg-[#16365c] max-[1024px]:h-[186px]" style={{ "--sky": `url(${skyBg})` }}>
        <div className={`${HOME_SKY} !inset-0 ![background-position:center_8%]`} aria-hidden="true" />
      </div>

      <main className="mx-auto max-w-[640px] px-[20px] pb-[56px]">
        <header className="mt-[28px]">
          <h1 className="m-0 text-[36px] font-bold leading-[40px] tracking-[-0.025em] text-[#101a23]">Gold Rewards</h1>
          <p className="mb-0 mt-[8px] text-[16px] leading-[24px] text-[#787878] [text-wrap:balance]">
            {live
              ? "Cash, mobile top-ups and Credits, for the people who keep showing up."
              : "Bigger rewards for the people who keep showing up."}
          </p>
        </header>

        {loading ? (
          <div className="mx-auto my-[64px] h-[32px] w-[32px] animate-[spin_0.8s_linear_infinite] rounded-[50%] border-[3px] border-solid border-[#e7e7e7] border-t-[#b57a00]" aria-label="Loading Gold Rewards" />
        ) : failed ? (
          <div className="mt-[40px] flex flex-col items-center gap-[16px] text-center text-[#787878]">
            <p>Could not load Gold Rewards. Check your connection and try again.</p>
            <button
              type="button"
              className={`${PILL_SM} ${PILL_NAVY}`}
              onClick={() => setRetryTick((n) => n + 1)}
            >
              Retry
            </button>
          </div>
        ) : live ? (
          <>
            <div className="mt-[14px] flex items-center gap-[10px]">
              <span className="text-[13px] leading-[18px] text-[#787878]">Official Payment Partner</span>
              <img src={khaltiLogo} alt="Khalti by IME" className="block h-auto w-[56px]" />
            </div>
            {sections.map((section) => (
              <section key={section.kind} className="mt-[32px]" aria-labelledby={`gold-${section.kind}`}>
                <h2 id={`gold-${section.kind}`} className="mb-[4px] mt-0 text-[22px] font-bold leading-[28px] tracking-[-0.01em] text-[#101a23]">{section.title}</h2>
                {section.copy ? <p className="mb-[8px] mt-0 text-[16px] leading-[24px] text-[#787878]">{section.copy}</p> : null}
                <div>
                  {section.offers.map((offer) => (
                    <RewardRow key={offer._id} kind={section.kind} offer={offer} onSelect={onSelect} />
                  ))}
                </div>
              </section>
            ))}
          </>
        ) : (
          <ComingSoon />
        )}
      </main>

      {sheet ? (
        <PayoutSheet
          offer={sheet.offer}
          kind={sheet.kind}
          onClose={() => setSheet(null)}
        />
      ) : null}
    </div>
  );
}
