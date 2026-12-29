import React from "react";
import QRCode from "react-qr-code";
import { X, Loader2, CheckCircle2, Target } from "lucide-react";
import { VOUCHER_TERMS } from "../../constants/voucherTerms";
import { discountHeadline } from "./voucherOfferFormatters.js";

const CLAIM_FONT = 'Inter, "Helvetica Neue", Helvetica, sans-serif';

const ctaClass =
  "reward-claim-cta inline-flex h-[48px] min-w-[118px] items-center justify-center gap-2 whitespace-nowrap rounded-full border-0 bg-[#0c1520] px-[22px] text-[13px] font-bold tracking-[-0.01em] text-white transition-[transform,box-shadow] duration-[220ms] ease-out hover:-translate-y-[2px] hover:shadow-[0_10px_20px_rgba(12,21,32,0.16)] disabled:cursor-not-allowed disabled:bg-[#eceff2] disabled:text-[#6d747c] disabled:opacity-100 disabled:shadow-none disabled:translate-y-0 max-[760px]:w-full";

const secondaryClass =
  "reward-claim-secondary inline-flex h-[48px] min-w-[118px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#d8dde3] bg-white px-[22px] text-[13px] font-bold tracking-[-0.01em] text-[#0c1520] transition-[transform,box-shadow] duration-[220ms] ease-out hover:-translate-y-[2px] hover:shadow-[0_10px_20px_rgba(12,21,32,0.16)] max-[760px]:w-full";

const setGoalClass =
  "reward-claim-set-goal inline-flex h-[48px] w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border-0 bg-white px-[22px] text-[15px] font-bold tracking-[-0.01em] text-[#0c1520] shadow-[inset_0_0_0_1.5px_#0c1520] transition-[transform,box-shadow,color] duration-[220ms] ease-out hover:-translate-y-[1px] disabled:cursor-not-allowed disabled:text-[#6d747c] disabled:shadow-[inset_0_0_0_1.5px_#d8dde3] disabled:translate-y-0";

export default function VoucherTicketFace({
  cardRef,
  accent,
  brandName,
  brandLogo = null,
  category,
  description,
  offer,
  validity,
  available,
  location,
  priceList = [],
  canRedeem,
  agreed,
  setAgreed,
  error,
  notEnoughCredits,
  isOut,
  userCredits,
  chargeCredits,
  loading,
  step,
  voucher,
  qrRef,
  onClose,
  onRedeem,
  onGoSurveys,
  onDownload,
  onViewVouchers,
  goalView = null,
  settingGoal = false,
  onSetGoal = null,
}) {
  return (
    <article
      ref={cardRef}
      className="reward-claim grid w-full min-h-[min(430px,calc(100dvh-3rem))] max-h-[calc(100dvh-3rem)] overflow-hidden rounded-[22px] bg-white shadow-[0_28px_80px_rgba(12,21,32,0.22)] max-[760px]:min-h-0 max-[760px]:max-h-[90vh] max-[760px]:grid-cols-1 max-[760px]:overflow-auto min-[761px]:grid-cols-[minmax(240px,0.92fr)_minmax(0,1.18fr)] min-[761px]:grid-rows-[minmax(0,1fr)]"
      style={{ ["--claim"]: accent, fontFamily: CLAIM_FONT }}
    >
      <aside
        className="reward-claim-brand flex min-h-0 flex-col items-center justify-between overflow-hidden px-7 pb-[22px] pt-7 text-center text-white max-[760px]:min-h-[280px]"
        style={{ background: accent || "#003049" }}
      >
        <p className="reward-claim-kicker m-0 text-[10px] font-semibold uppercase tracking-[0.22em] text-[rgba(255,255,255,0.62)]">
          Eruchi exclusive
        </p>
        <div
          className={`reward-claim-arch mb-1 mt-[22px] flex aspect-square w-[min(228px,82%)] items-center justify-center bg-white text-[#0c1520] ${
            brandLogo ? "px-5 pb-4 pt-7" : "px-6 pb-5 pt-9"
          }`}
          style={{ borderRadius: "50% 50% 0 0" }}
        >
          {brandLogo ? (
            <img
              src={brandLogo}
              alt=""
              className="reward-claim-arch-logo block h-[min(72%,132px)] w-[min(72%,132px)] object-contain"
            />
          ) : (
            <span className="text-center text-[clamp(20px,2.4vw,28px)] font-semibold leading-[1.12] tracking-[-0.04em]">
              {brandName}
            </span>
          )}
        </div>
        <p className="reward-claim-tagline mt-[18px] text-[clamp(16px,1.7vw,20px)] font-medium leading-[1.25] tracking-[-0.03em]">
          A little reward.
          <br />
          A great experience.
        </p>
        <p className="reward-claim-mark mt-[22px] text-[9px] font-semibold uppercase tracking-[0.18em] text-[rgba(255,255,255,0.55)]">
          Claim it. Enjoy it.
        </p>
      </aside>

      <div className="reward-claim-body relative flex min-h-0 flex-col overflow-hidden px-9 pb-[22px] pt-8 text-[#0c1520] max-[760px]:overflow-visible max-[760px]:px-5 max-[760px]:pb-[18px] max-[760px]:pt-6">
        <button
          type="button"
          className="reward-claim-close absolute right-[14px] top-[14px] z-[3] inline-flex h-8 w-8 items-center justify-center rounded-lg border-0 bg-transparent text-[#9aa1a8] transition-[background,color] duration-200 hover:bg-[#f4f6f8] hover:text-[#0c1520]"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={18} />
        </button>

        {step === "confirm" && (
          <>
            <div className="reward-claim-scroll min-[761px]:min-h-0 min-[761px]:flex-1 min-[761px]:overflow-y-auto min-[761px]:overscroll-contain min-[761px]:pr-1">
            <p className="reward-claim-category m-0 mb-2 text-xs font-medium text-[#8a8f96]">
              {category}
            </p>
            <h2 className="reward-claim-title m-0 pr-7 text-[clamp(26px,3vw,34px)] font-bold leading-[1.08] tracking-[-0.045em]">
              {brandName}
            </h2>
            <p className="reward-claim-copy mt-2.5 max-w-[34rem] text-[13px] font-normal leading-[1.55] text-[#8a8f96]">
              {description}
            </p>

            <div className="reward-claim-deal mt-[18px] rounded-2xl bg-[#f3f4f6] px-[22px] py-5">
              <strong className="block text-[clamp(28px,3.2vw,36px)] font-extrabold uppercase leading-none tracking-[-0.04em]">
                {discountHeadline(offer)}
              </strong>
              <span className="mt-2 block text-[13px] font-normal text-[#8a8f96]">
                {offer.title}
              </span>
            </div>

            <dl className="reward-claim-meta mt-[18px] grid gap-2">
              {[
                ["Validity", validity],
                ["Available", available],
                ["Location", location],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="grid grid-cols-[88px_minmax(0,1fr)] items-baseline gap-3"
                >
                  <dt className="m-0 text-xs font-normal leading-[1.4] text-[#9aa1a8]">
                    {label}
                  </dt>
                  <dd className="m-0 text-right text-xs font-medium leading-[1.4] text-[#5b6168]">
                    {value}
                  </dd>
                </div>
              ))}
            </dl>

            {Array.isArray(priceList) && priceList.length > 0 ? (
              <section className="reward-claim-price-list mt-1" aria-label="Price list">
                <h3 className="m-0 pt-2.5 text-xs font-normal leading-[17px] text-[#9aa1a8]">
                  {priceList.some((item) => item.estimated) ? "Price (estimated)" : "Price list"}
                </h3>
                {priceList.map((item, index) => (
                  <div
                    key={`${item.name || "item"}-${index}`}
                    className={`py-2.5 pb-3 ${index === 0 ? "" : "border-t border-[#e7e7e7]"} ${
                      index === priceList.length - 1 ? "pb-1.5" : ""
                    }`}
                  >
                    <p className="m-0 text-sm font-semibold leading-5 text-[#101a23]">
                      {item.name}
                    </p>
                    <div className="mt-1.5 grid grid-cols-2 gap-3">
                      <div>
                        <span className="block text-xs leading-4 text-[#9aa1a8]">Original price</span>
                        <span className="mt-0.5 block text-sm leading-[22px] text-[#6b7280] line-through decoration-[#6b7280]">
                          {item.originalPrice || "—"}
                        </span>
                      </div>
                      <div>
                        <span className="block text-xs leading-4 text-[#9aa1a8]">After discount</span>
                        <span className="mt-0.5 block text-base font-bold leading-[22px] tracking-[-0.01em] text-[#101a23]">
                          {item.afterDiscount || "—"}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </section>
            ) : null}

            {canRedeem && (
              <div className="reward-claim-legal mt-3.5 flex flex-wrap items-center gap-1.5">
                <label className="reward-claim-agree m-0 flex cursor-pointer items-start gap-2 text-[11px] text-[#5b6168]">
                  <input
                    type="checkbox"
                    className="mt-0.5"
                    checked={agreed}
                    onChange={(event) => setAgreed(event.target.checked)}
                  />
                  I have read and agree to the
                </label>
                <details className="reward-claim-terms m-0 text-[11px] text-[#8a8f96] open:basis-full open:grow">
                  <summary className="cursor-pointer list-none font-medium text-[#5b6168] underline underline-offset-2 [&::-webkit-details-marker]:hidden">
                    Terms &amp; Conditions
                  </summary>
                  <ul className="mt-2 grid w-full gap-1 pl-[18px]">
                    {VOUCHER_TERMS.map((term, i) => (
                      <li key={i}>{term}</li>
                    ))}
                  </ul>
                </details>
              </div>
            )}

            {goalView?.kind === "too_big" ? (
              <p className="mt-4 text-center text-[14px] leading-[1.45] text-[#5b6168]">
                {goalView.body}
              </p>
            ) : null}

            {goalView && goalView.kind !== "too_big" && goalView.title ? (
              <div className="mt-4 rounded-[20px] bg-[#f5fbff] px-4 py-3.5 shadow-[inset_0_0_0_1.5px_#d7f3ff]">
                <h3 className="m-0 flex items-center gap-2 text-[15px] font-bold leading-[1.3] tracking-[-0.01em] text-[#0c1520]">
                  <Target size={18} strokeWidth={2.2} aria-hidden="true" />
                  {goalView.title}
                </h3>
                <p className="mt-1.5 m-0 text-[14px] leading-[1.45] text-[#5b6168]">
                  {goalView.body}
                </p>
                {goalView.showProgress ? (
                  <>
                    <div
                      className="mt-3 h-2 overflow-hidden rounded-full bg-[#d7f3ff]"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={goalView.price}
                      aria-valuenow={Math.min(goalView.earned, goalView.price)}
                    >
                      <i
                        className="block h-full rounded-full bg-[#0c1520]"
                        style={{ width: `${goalView.percent || 0}%` }}
                      />
                    </div>
                    <p className="mt-2 mb-0 flex items-baseline justify-between gap-3 text-[13px] font-semibold tabular-nums text-[#0c1520]">
                      <span>
                        {goalView.earned} of {goalView.price} Ruchi Credits
                      </span>
                      <span className="font-medium text-[#5b6168]">{goalView.daysLeft}</span>
                    </p>
                  </>
                ) : null}
              </div>
            ) : null}

            {error ? (
              <p className="reward-claim-error mt-2 text-xs font-medium text-[#e11d48]">
                {error}
              </p>
            ) : null}
            </div>

            <div className="reward-claim-foot mt-3 shrink-0 border-t border-[#eceff2] pt-4">
              <div className="flex flex-col items-start gap-1.5">
                <p className="reward-claim-credits m-0 text-[26px] font-bold leading-none tracking-[-0.03em] text-[#0c1520]">
                  {goalView?.priceInstead ? (
                    <>
                      {chargeCredits}{" "}
                      <span className="text-[13px] font-medium tracking-normal text-[#5b6168]">
                        instead of {goalView.full} Ruchi Credits
                      </span>
                    </>
                  ) : (
                    <>
                      {chargeCredits ?? offer.creditsRequired ?? 0}{" "}
                      <span className="text-[13px] font-medium tracking-normal text-[#5b6168]">
                        Ruchi Credits
                      </span>
                    </>
                  )}
                </p>
                <p className="reward-claim-balance m-0 text-[13px] font-medium text-[#5b6168]">
                  Your balance: {userCredits} Ruchi Credits
                </p>
                {notEnoughCredits && !isOut ? (
                  <p className="reward-claim-error m-0 text-[14px] font-semibold text-[#c0262d]">
                    Not enough Ruchi Credits
                  </p>
                ) : null}
              </div>

              <div className="mt-4 flex flex-col gap-2.5">
                {goalView?.showSetGoal ? (
                  <button
                    type="button"
                    className={setGoalClass}
                    onClick={onSetGoal}
                    disabled={!goalView.setGoalEnabled || settingGoal || !onSetGoal}
                  >
                    {settingGoal ? <Loader2 size={16} className="animate-spin" /> : <Target size={18} strokeWidth={2.2} aria-hidden="true" />}
                    Set as goal, {goalView.discount}% off
                  </button>
                ) : null}
                {isOut ? (
                  <button type="button" className={ctaClass} disabled>
                    Sold out
                  </button>
                ) : notEnoughCredits && goalView ? (
                  <button type="button" className={ctaClass} disabled>
                    Buy for {chargeCredits} Ruchi Credits
                  </button>
                ) : notEnoughCredits ? (
                  <button type="button" className={ctaClass} onClick={onGoSurveys}>
                    Find a survey
                  </button>
                ) : (
                  <button
                    type="button"
                    className={ctaClass}
                    onClick={onRedeem}
                    disabled={loading || !agreed}
                  >
                    {loading && <Loader2 size={16} className="animate-spin" />}
                    Buy for {chargeCredits} Ruchi Credits
                  </button>
                )}
              </div>
            </div>

            <p className="reward-claim-note mt-3 shrink-0 text-[10px] leading-[1.4] text-[#b0b4b8]">
              Present your voucher at the venue. Terms and conditions apply.
            </p>
          </>
        )}

        {step === "success" && voucher && (
          <div className="reward-claim-success flex min-h-0 flex-1 flex-col overflow-y-auto">
            <div className="reward-claim-success-head flex items-center gap-2.5 text-[#0c1520]">
              <CheckCircle2 size={22} className="text-[#16a34a]" />
              <h2 className="m-0 text-[22px] font-bold tracking-[-0.04em]">Voucher bought</h2>
            </div>
            <div
              ref={qrRef}
              className="reward-claim-qr mx-auto mt-[22px] w-fit origin-center rounded-2xl border border-[#eceff2] bg-white p-3"
            >
              <QRCode
                value={JSON.stringify({ v: voucher._id, t: voucher.redemptionToken })}
                size={168}
              />
            </div>
            <p className="reward-claim-copy mt-2.5 max-w-[34rem] text-[13px] font-normal leading-[1.55] text-[#8a8f96]">
              Show this QR to store staff to redeem.
            </p>
            {voucher.redemptionCode ? (
              <div className="reward-claim-code mt-3.5 text-center">
                <p className="reward-claim-code-label m-0 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#9aa1a8]">
                  Or give staff this code
                </p>
                <p className="reward-claim-code-value mt-1 text-[22px] font-bold tracking-[0.28em] text-[#0c1520]">
                  {voucher.redemptionCode}
                </p>
              </div>
            ) : null}
            <div className="reward-claim-success-actions mt-[18px] flex flex-wrap gap-2.5">
              <button type="button" className={secondaryClass} onClick={onDownload}>
                Download voucher
              </button>
              <button type="button" className={ctaClass} onClick={onViewVouchers}>
                View my vouchers
              </button>
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
