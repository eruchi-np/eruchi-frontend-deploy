import { useEffect, useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { voucherAPI } from '../../services/api';
import { isOfferAvailable } from '../../utils/pickSurveyOffers';
import { VOUCHER_CARD_COLORS } from '../../utils/voucherGoal';
import { useAuth } from '../../context/AuthContext';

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

function comeBackLabel(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'Asia/Kathmandu',
  }).format(date);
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

function TooSoonVoucherCard({ offer, index, compact }) {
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

export default function MerchantFeedbackTooSoon() {
  const location = useLocation();
  const { user } = useAuth();
  const coinId = useId().replace(/:/g, '');
  const stateAvailableAt = location.state?.availableAt || '';
  const alreadyCompleted = Boolean(location.state?.alreadyCompleted);
  const [availableAt, setAvailableAt] = useState(stateAvailableAt);
  const comeBack = comeBackLabel(availableAt);
  const [previewOffers, setPreviewOffers] = useState([]);
  const [minCredits, setMinCredits] = useState(null);

  useEffect(() => {
    if (stateAvailableAt) {
      try { sessionStorage.setItem('eruchi_mf_too_soon', stateAvailableAt); } catch { /* ignore */ }
      setAvailableAt(stateAvailableAt);
      return;
    }
    if (alreadyCompleted) return;
    try {
      setAvailableAt(sessionStorage.getItem('eruchi_mf_too_soon') || '');
    } catch {
      setAvailableAt('');
    }
  }, [stateAvailableAt, alreadyCompleted]);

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

  const rewardsHeading = minCredits
    ? `Real discounts from ${minCredits} Ruchi Credits.`
    : 'Real discounts at partner shops.';
  const body = alreadyCompleted
    ? 'You already completed this feedback form.'
    : comeBack
      ? `You can share feedback with each business once every 15 days. Come back on ${comeBack} to share again.`
      : 'You can share feedback with each business once every 15 days.';
  const surveyHref = user ? '/standalone-surveys' : '/signup';

  const primaryBtn =
    'flex h-[56px] w-full items-center justify-center rounded-[28px] bg-[#2563eb] text-[17px] font-semibold tracking-[-0.005em] text-white no-underline hover:bg-[#1d4ed8] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#93c5fd] md:inline-flex md:w-auto md:min-w-[260px] md:px-9';
  const secondaryBtn =
    'flex h-[56px] w-full items-center justify-center rounded-[28px] border-2 border-[#2563eb] bg-white text-[17px] font-semibold text-[#2563eb] no-underline hover:bg-[#eef6ff] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#93c5fd] md:inline-flex md:w-auto md:min-w-[220px] md:px-8';
  const altLink =
    'font-semibold text-[#2563eb] underline underline-offset-[3px] hover:text-[#1d4ed8] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-[3px] focus-visible:outline-[#93c5fd]';

  return (
    <div className="bg-white">
      <main className="flex flex-col items-center px-5 pb-7 pt-3.5 text-center md:px-0 md:pb-10 md:pt-9">
        <div className="relative flex h-[132px] w-[132px] items-center justify-center rounded-full bg-[#eef6ff] shadow-[0_0_0_10px_#f6faff] md:h-[176px] md:w-[176px] md:shadow-[0_0_0_12px_#f6faff]">
          <div className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-white shadow-[0_0_0_1px_#dbe8fb] md:h-[112px] md:w-[112px]">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="#2563eb" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5" />
              <path d="M16 2v4" />
              <path d="M8 2v4" />
              <path d="M3 10h5" />
              <path d="M17.5 17.5 16 16.3V14" />
              <circle cx="16" cy="16" r="6" />
            </svg>
          </div>
          {alreadyCompleted ? null : (
            <div className="absolute -right-4 bottom-1 box-content flex h-[26px] items-center rounded-[19px] border-4 border-white bg-[#101a23] px-3 text-[17px] font-bold leading-none text-white md:h-[30px] md:rounded-[21px] md:px-[15px] md:text-[19px]">
              15 days
            </div>
          )}
        </div>
        <h1 className="mt-[26px] max-w-[16ch] text-[34px] font-bold leading-[38px] tracking-[-0.03em] text-[#101a23] md:mt-[30px] md:max-w-none md:text-[48px] md:leading-[52px]">
          You’ve already given feedback here
        </h1>
        <p className="mt-2.5 max-w-[560px] text-[17px] leading-[26px] text-[#4b5563] md:mt-3 md:text-[20px] md:leading-[30px]">
          {body}
        </p>
        <div className="mt-[22px] flex w-full flex-col gap-3 md:mt-7 md:w-auto md:flex-row md:gap-4">
          <Link to="/shop" className={primaryBtn}>Browse rewards</Link>
          <Link to={surveyHref} className={secondaryBtn}>Answer a survey</Link>
        </div>
        {user ? null : (
          <p className="mt-4 text-[15px] leading-[22px] text-[#5b6672] md:mt-[18px] md:text-[16px] md:leading-6">
            New to eRuchi?{' '}
            <Link to="/signup" className={altLink}>Create an account</Link>
          </p>
        )}
      </main>

      <section className="bg-[#f4f8ff] pb-10 pt-9 md:flex md:justify-center md:pb-[72px] md:pt-14">
        <div className="md:flex md:w-[1120px] md:max-w-[calc(100%-3rem)] md:items-center md:gap-14">
          <div className="px-5 text-left md:w-[420px] md:flex-none md:px-0">
            <h2 className="text-[30px] font-bold leading-[35px] tracking-[-0.03em] text-[#101a23] md:text-[40px] md:leading-[46px]">
              {rewardsHeading}
            </h2>
            <p className="mt-2.5 text-[16px] leading-6 text-[#4b5563] md:mt-4 md:text-[18px] md:leading-7">
              Vouchers from partner restaurants, shops and experiences. Keep earning with quick surveys while you wait.
            </p>
          </div>

          {previewOffers.length > 0 ? (
            <>
              <div className="mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:hidden">
                {previewOffers.map((offer, index) => (
                  <TooSoonVoucherCard key={offer._id || index} offer={offer} index={index} compact />
                ))}
              </div>
              <div className="mt-6 hidden items-start gap-6 md:mt-0 md:flex">
                {previewOffers.map((offer, index) => (
                  <div key={offer._id || index} className={index === 1 ? 'mt-10' : ''}>
                    <TooSoonVoucherCard offer={offer} index={index} />
                  </div>
                ))}
              </div>
            </>
          ) : null}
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
        {user ? (
          <Link to="/shop" className={`${primaryBtn} mt-9 md:mt-16`}>Browse rewards</Link>
        ) : (
          <>
            <Link to="/signup" className={`${primaryBtn} mt-9 md:mt-16`}>Create an account</Link>
            <p className="mt-[18px] text-[15px] leading-[22px] text-[#5b6672] md:mt-5 md:text-[16px] md:leading-6">
              Already have an account?{' '}
              <Link to="/login" className={altLink}>Log in</Link>
            </p>
          </>
        )}
      </section>
    </div>
  );
}
