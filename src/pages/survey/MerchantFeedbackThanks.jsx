import { useEffect, useId, useState } from 'react';
import { Link, useLocation, Navigate } from 'react-router-dom';
import { voucherAPI } from '../../services/api';
import { stashMerchantFeedbackClaim, peekMerchantFeedbackClaim } from '../../utils/merchantFeedbackClaim';
import { isOfferAvailable } from '../../utils/pickSurveyOffers';
import { VOUCHER_CARD_COLORS } from '../../utils/voucherGoal';

function creditPhrase(credits) {
  return credits === 1 ? '1 Ruchi Credit' : `${credits} Ruchi Credits`;
}

function daysLeftLabel(offer) {
  if (offer.validUntil) {
    const days = Math.ceil((new Date(offer.validUntil) - Date.now()) / 86400000);
    if (days <= 0) return 'Ended';
    if (days === 1) return 'Only 1 day left';
    return `Only ${days} days left`;
  }
  if (offer.expiryDays) return `Valid ${offer.expiryDays} days once claimed`;
  return '';
}

function discountLabel(offer) {
  if (offer.discountType === 'percentage') return `${offer.discountValue}% off`;
  if (offer.discountType === 'free_item') return 'Free';
  if (offer.discountType === 'value_combo') return 'Value combo';
  if (offer.discountValue != null && offer.discountValue !== '') {
    return `Rs. ${offer.discountValue} off`;
  }
  return '';
}

function pickPreviewOffers(offers) {
  const ready = offers
    .filter((offer) => isOfferAvailable(offer) && Number(offer.creditsRequired) > 0)
    .sort((a, b) => Number(a.creditsRequired) - Number(b.creditsRequired));
  if (ready.length <= 2) return ready.slice().reverse();
  return [ready[ready.length - 1], ready[0]];
}

function BrandMark({ logo, name }) {
  const [failed, setFailed] = useState(!logo);
  if (!logo || failed) {
    return (
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f4f6f8] text-[20px] font-bold text-[#003049]">
        {name.charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={logo}
      alt=""
      className="h-11 w-11 shrink-0 rounded-full bg-white object-contain"
      onError={() => setFailed(true)}
    />
  );
}

function CoinMark({ size, gradientId }) {
  const rim = `${gradientId}-rim`;
  const face = `${gradientId}-face`;
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <linearGradient id={rim} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b8f0ff" />
          <stop offset=".45" stopColor="#3399ff" />
          <stop offset="1" stopColor="#1458b0" />
        </linearGradient>
        <linearGradient id={face} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b86ec" />
          <stop offset=".55" stopColor="#4aa6ff" />
          <stop offset="1" stopColor="#63b8ff" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="98" fill={`url(#${rim})`} />
      <circle cx="100" cy="100" r="86" fill={`url(#${face})`} />
      <circle cx="100" cy="100" r="74" fill="none" stroke="#ffffff" strokeOpacity=".5" strokeWidth="2" />
      <path d="M38 78A68 68 0 0 1 100 32" fill="none" stroke="#ffffff" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
      <text x="100" y="128" textAnchor="middle" fontFamily="Inter,Helvetica,sans-serif" fontWeight="800" fontSize="70" letterSpacing="-3" fill="#0f4fa3" fillOpacity=".45">RC</text>
      <text x="100" y="125" textAnchor="middle" fontFamily="Inter,Helvetica,sans-serif" fontWeight="800" fontSize="70" letterSpacing="-3" fill="#ffffff">RC</text>
    </svg>
  );
}

function ThanksVoucherCard({ offer, index, compact }) {
  const color = VOUCHER_CARD_COLORS[Math.abs(index) % VOUCHER_CARD_COLORS.length];
  const brandName = offer.business?.brandName || offer.business?.name || 'Partner';
  const brandLogo = offer.business?.logo || offer.business?.logoUrl || null;
  const cost = Number(offer.creditsRequired) || 0;
  const deal = discountLabel(offer);
  const meta = daysLeftLabel(offer);
  const sizeClass = compact
    ? 'h-[260px] w-[282px] snap-start'
    : 'h-[295px] w-[320px]';

  return (
    <Link
      to="/shop"
      className={`relative block shrink-0 overflow-hidden rounded-[10px] text-center text-white no-underline shadow-[0_12px_28px_rgba(16,26,35,0.12)] ${sizeClass}`}
      style={{ backgroundColor: color }}
    >
      <span className="absolute left-1/2 top-0 z-[1] flex h-[108px] w-[56%] -translate-x-1/2 flex-col items-center rounded-b-[999px] bg-white px-3 pb-3 pt-3 text-[#0c1520]">
        <BrandMark logo={brandLogo} name={brandName} />
        <span className="mt-1.5 line-clamp-2 text-[11px] font-bold leading-[1.2] tracking-[-0.01em]">{brandName}</span>
      </span>
      <span className="flex h-full flex-col items-center px-5 pb-4 pt-[122px]">
        <span className="line-clamp-3 text-[22px] font-extrabold leading-[1.15]">{offer.title}</span>
        {deal ? (
          <span className="mt-2 text-[13px] font-semibold uppercase tracking-[0.04em] text-white/90">{deal}</span>
        ) : null}
        <span className="mt-auto pt-3 text-[13px] font-medium uppercase tracking-[0.05em]">
          {cost} Ruchi Credits
        </span>
        {meta ? <span className="mt-1 text-[10px] tracking-[0.04em] text-white/80">{meta}</span> : null}
      </span>
    </Link>
  );
}

/**
 * Guest post-submit: claim credits via login or create account.
 */
export default function MerchantFeedbackThanks() {
  const location = useLocation();
  const coinId = useId().replace(/:/g, '');
  const stateCredits = Number(location.state?.creditsPending);
  const stateToken = location.state?.claimToken;
  const stashed = peekMerchantFeedbackClaim();

  const claimToken = stateToken || stashed?.claimToken;
  const credits = Number.isFinite(stateCredits)
    ? stateCredits
    : (stashed?.creditsPending || 0);

  const [previewOffers, setPreviewOffers] = useState([]);
  const [minCredits, setMinCredits] = useState(null);

  useEffect(() => {
    if (stateToken) stashMerchantFeedbackClaim(stateToken, credits);
  }, [stateToken, credits]);

  useEffect(() => {
    let cancelled = false;
    voucherAPI.getOffers({ all: 1, skipErrorToast: true, skipAuthRedirect: true })
      .then((offersRes) => {
        if (cancelled) return;
        const responseData = offersRes.data?.data || offersRes.data;
        const offers = Array.isArray(responseData) ? responseData : [];
        const available = offers.filter(
          (offer) => isOfferAvailable(offer) && Number(offer.creditsRequired) > 0
        );
        const cheapest = available.reduce((min, offer) => {
          const cost = Number(offer.creditsRequired);
          return min == null || cost < min ? cost : min;
        }, null);
        setMinCredits(cheapest);
        setPreviewOffers(pickPreviewOffers(offers));
      })
      .catch(() => {
        if (!cancelled) {
          setPreviewOffers([]);
          setMinCredits(null);
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!claimToken) {
    return <Navigate to="/" replace />;
  }

  const loginNext = `/mf/claim?c=${encodeURIComponent(claimToken)}`;
  const loginHref = `/login?next=${encodeURIComponent(loginNext)}`;
  const signupHref = `/signup?mf_claim=${encodeURIComponent(claimToken)}`;
  const claimLine = credits > 0
    ? `Log in and claim your ${creditPhrase(credits)}.`
    : 'Log in and claim your reward.';
  const rewardsHeading = minCredits
    ? `Real discounts from ${minCredits} Ruchi Credits.`
    : 'Real discounts at partner shops.';
  const rewardsBlurb = minCredits && credits > 0
    ? credits >= minCredits
      ? `Vouchers from partner restaurants, shops and experiences. Your ${creditPhrase(credits)} already cover one.`
      : `Vouchers from partner restaurants, shops and experiences. Your ${creditPhrase(credits)} already get you most of the way to one.`
    : 'Vouchers from partner restaurants, shops and experiences.';

  const primaryBtn =
    'flex h-[56px] w-full items-center justify-center rounded-[28px] bg-[#2563eb] text-[17px] font-semibold tracking-[-0.005em] text-white no-underline hover:bg-[#1d4ed8] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#93c5fd] md:inline-flex md:w-auto md:min-w-[260px] md:px-9';
  const altLink =
    'font-semibold text-[#2563eb] underline underline-offset-[3px] hover:text-[#1d4ed8] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#93c5fd]';

  return (
    <div className="bg-white">
      <main className="flex flex-col items-center px-5 pb-7 pt-3.5 text-center md:px-0 md:pb-10 md:pt-9">
        <div className="relative flex h-[132px] w-[132px] items-center justify-center rounded-full bg-[#eef6ff] shadow-[0_0_0_10px_#f6faff] md:h-[176px] md:w-[176px] md:shadow-[0_0_0_12px_#f6faff]">
          <span className="md:hidden">
            <CoinMark size={82} gradientId={`${coinId}-m`} />
          </span>
          <span className="hidden md:block">
            <CoinMark size={112} gradientId={`${coinId}-d`} />
          </span>
          {credits > 0 ? (
            <div className="absolute -right-4 bottom-1 box-content flex h-[26px] items-center rounded-[19px] border-4 border-white bg-[#101a23] px-3 text-[17px] font-bold leading-none tabular-nums text-white md:h-[30px] md:rounded-[21px] md:px-[15px] md:text-[19px]">
              +{credits}
            </div>
          ) : null}
        </div>
        <h1 className="mt-[26px] max-w-[18ch] text-[34px] font-bold leading-[38px] tracking-[-0.03em] text-[#101a23] md:mt-[30px] md:max-w-none md:text-[48px] md:leading-[52px]">
          Thanks for your feedback!
        </h1>
        <p className="mt-2.5 text-[17px] leading-[26px] text-[#4b5563] md:mt-3 md:text-[20px] md:leading-[30px]">
          {claimLine}
        </p>
        <Link to={loginHref} className={`${primaryBtn} mt-[22px] md:mt-7`}>
          Log in and claim
        </Link>
        <p className="mt-4 text-[15px] leading-[22px] text-[#5b6672] md:mt-[18px] md:text-[16px] md:leading-6">
          New to eRuchi?{' '}
          <Link to={signupHref} className={altLink}>Create an account</Link>
          {' '}and claim.
        </p>
        <a
          href="#rewards"
          className="mt-[22px] inline-flex items-center gap-1.5 text-[15px] font-semibold text-[#2563eb] no-underline hover:text-[#1d4ed8] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#93c5fd] md:mt-[30px] md:text-[16px]"
        >
          What are Ruchi Credits worth?
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </a>
      </main>

      <section id="rewards" className="bg-[#f4f8ff] pb-10 pt-9 md:flex md:justify-center md:pb-[72px] md:pt-14">
        <div className="md:flex md:w-[1120px] md:max-w-[calc(100%-3rem)] md:items-center md:gap-14">
          <div className="px-5 text-left md:w-[420px] md:flex-none md:px-0">
            <h2 className="text-[30px] font-bold leading-[35px] tracking-[-0.03em] text-[#101a23] md:text-[40px] md:leading-[46px]">
              {rewardsHeading}
            </h2>
            <p className="mt-2.5 text-[16px] leading-6 text-[#4b5563] md:mt-4 md:text-[18px] md:leading-7">
              {rewardsBlurb}
            </p>
            <Link to="/shop" className={`${altLink} mt-6 hidden text-[16px] md:inline-block`}>
              See all rewards
            </Link>
          </div>

          {previewOffers.length > 0 ? (
            <>
              <div className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:hidden">
                {previewOffers.map((offer, index) => (
                  <ThanksVoucherCard key={offer._id || index} offer={offer} index={index} compact />
                ))}
              </div>
              <div className="hidden items-start gap-6 md:flex">
                {previewOffers.map((offer, index) => (
                  <div key={offer._id || index} className={index === 1 ? 'mt-10' : ''}>
                    <ThanksVoucherCard offer={offer} index={index} />
                  </div>
                ))}
              </div>
            </>
          ) : null}

          <div className="mt-4 px-5 md:hidden">
            <Link to="/shop" className={`${altLink} text-[15px]`}>
              See all rewards
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-white px-5 pb-[52px] pt-11 text-center md:flex md:flex-col md:items-center md:px-0 md:pb-24 md:pt-[88px]">
        <h2 className="mx-auto max-w-[760px] text-[28px] font-bold leading-[33px] tracking-[-0.03em] text-[#101a23] md:text-[36px] md:leading-[42px]">
          You share the opinion. We spread the reward.
        </h2>
        <div className="mt-8 flex flex-col gap-6 md:mt-14 md:w-[1040px] md:max-w-full md:flex-row md:gap-12">
          <div className="flex items-start gap-4 text-left md:min-w-0 md:flex-1 md:flex-col md:items-center md:text-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_0_0_1px_#dbe8fb] md:h-16 md:w-16">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
                <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                <path d="m9 14 2 2 4-4" />
              </svg>
            </div>
            <div className="min-w-0 md:flex md:flex-col md:items-center">
              <h3 className="text-[18px] font-semibold leading-6 tracking-[-0.01em] text-[#101a23] md:mt-5 md:text-[20px] md:leading-[26px]">Answer quick surveys</h3>
              <p className="mt-1 text-[15px] leading-[22px] text-[#4b5563] md:mt-2 md:max-w-[270px] md:text-[16px] md:leading-6">Polls and surveys that fit into a spare minute, right from your phone.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 text-left md:min-w-0 md:flex-1 md:flex-col md:items-center md:text-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_0_0_1px_#dbe8fb] md:h-16 md:w-16">
              <CoinMark size={34} gradientId={`${coinId}-s`} />
            </div>
            <div className="min-w-0 md:flex md:flex-col md:items-center">
              <h3 className="text-[18px] font-semibold leading-6 tracking-[-0.01em] text-[#101a23] md:mt-5 md:text-[20px] md:leading-[26px]">Earn Ruchi Credits every time</h3>
              <p className="mt-1 text-[15px] leading-[22px] text-[#4b5563] md:mt-2 md:max-w-[270px] md:text-[16px] md:leading-6">Every response adds Ruchi Credits to your balance.</p>
            </div>
          </div>
          <div className="flex items-start gap-4 text-left md:min-w-0 md:flex-1 md:flex-col md:items-center md:text-center">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_0_0_1px_#dbe8fb] md:h-16 md:w-16">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z" />
                <path d="M13 5v2" />
                <path d="M13 11v2" />
                <path d="M13 17v2" />
              </svg>
            </div>
            <div className="min-w-0 md:flex md:flex-col md:items-center">
              <h3 className="text-[18px] font-semibold leading-6 tracking-[-0.01em] text-[#101a23] md:mt-5 md:text-[20px] md:leading-[26px]">Spend them on real rewards</h3>
              <p className="mt-1 text-[15px] leading-[22px] text-[#4b5563] md:mt-2 md:max-w-[270px] md:text-[16px] md:leading-6">Redeem them for vouchers at partner restaurants and shops.</p>
            </div>
          </div>
        </div>
        <Link to={signupHref} className={`${primaryBtn} mt-9 md:mt-16`}>
          Create an account and claim
        </Link>
        <p className="mt-[18px] text-[15px] leading-[22px] text-[#5b6672] md:mt-5 md:text-[16px] md:leading-6">
          Already have an account?{' '}
          <Link to={loginHref} className={altLink}>Log in and claim</Link>
        </p>
      </section>
    </div>
  );
}
