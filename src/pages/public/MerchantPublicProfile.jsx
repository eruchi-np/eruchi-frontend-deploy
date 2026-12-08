import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Clock, Instagram, Globe, MapPin, Phone, Loader2, Star } from 'lucide-react';
import toast from 'react-hot-toast';
import { businessAPI, userAPI, voucherAPI } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { rememberReturnPath } from '../../utils/auth';
import { isGoalFlow } from '../../utils/onboardingGate';
import VoucherRedeemModal from '../../components/widgets/VoucherRedeemModal';
import { GOAL_SET_TOAST } from '../../utils/voucherGoal';
import { instagramUrl, instagramLabel, websiteUrl } from '../../utils/merchantLinks';
import usePageMeta from '../../hooks/usePageMeta';

const formatHours = (hours) => {
  if (!hours?.open && !hours?.close) return null;
  return [hours.open, hours.close].filter(Boolean).join(' – ');
};

const discountLabel = (offer) => {
  if (offer.discountType === 'percentage') return `${offer.discountValue}% off`;
  if (offer.discountType === 'free_item') return offer.discountValue ? `Free ${offer.discountValue}` : 'Free item';
  if (offer.discountType === 'value_combo') return 'Value combo';
  return `Rs. ${offer.discountValue} off`;
};

export default function MerchantPublicProfile() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [business, setBusiness] = useState(null);
  const [offers, setOffers] = useState([]);
  const [selectedOffer, setSelectedOffer] = useState(null);
  const [userCredits, setUserCredits] = useState(0);
  const [goal, setGoal] = useState(null);
  const [slotOpen, setSlotOpen] = useState(true);
  const [slotAt, setSlotAt] = useState(null);
  const [nextDiscountPercent, setNextDiscountPercent] = useState(15);
  const [posterIndex, setPosterIndex] = useState(0);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const { data } = await businessAPI.getPublicProfile(id, { skipErrorToast: true });
        setBusiness(data.data.business);
        setOffers(data.data.offers || []);
        try {
          const profileRes = await userAPI.getProfile({ skipAuthRedirect: true, skipErrorToast: true });
          setUserCredits(
            profileRes.data?.data?.user?.credits ??
              profileRes.data?.user?.credits ??
              0
          );
        } catch {
          setUserCredits(user?.credits || 0);
        }
        if (user && !user.limitedSession) {
          try {
            const goalRes = await voucherAPI.getGoal({ skipAuthRedirect: true, skipErrorToast: true });
            setGoal(goalRes.data?.goal || null);
            setSlotOpen(goalRes.data?.slotOpen !== false);
            setSlotAt(goalRes.data?.slotAt || null);
            setNextDiscountPercent(Number(goalRes.data?.nextDiscountPercent) || 15);
          } catch {
            setGoal(null);
            setSlotOpen(true);
            setSlotAt(null);
            setNextDiscountPercent(15);
          }
        } else {
          setGoal(null);
          setSlotOpen(true);
          setSlotAt(null);
          setNextDiscountPercent(15);
        }
      } catch (err) {
        setBusiness(null);
        toast.error(err.response?.data?.message || 'Store not found');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, retryTick, user?._id, user?.limitedSession, user?.credits]);

  const displayName = business?.brandName || business?.name;
  usePageMeta({
    title: displayName || 'Partner store',
    description: business?.description
      ? String(business.description).slice(0, 160)
      : 'View this eRuchi partner store and redeem credit rewards.',
    index: Boolean(business),
    canonicalPath: `/shop/merchant/${id}`,
  });

  const posters = business?.posters?.filter(Boolean) || [];

  useEffect(() => {
    if (posters.length < 2) return undefined;
    const interval = setInterval(() => {
      setPosterIndex((prev) => (prev + 1) % posters.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [posters.length]);

  const handleRedeem = (offer) => {
    if (!user || user.limitedSession) {
      toast.error('Please log in to redeem vouchers.');
      rememberReturnPath(
        `${window.location.pathname}${window.location.search}${window.location.hash}`
      );
      navigate('/login');
      return;
    }
    if (!user.isProfileComplete && !isGoalFlow(user)) {
      toast.error('Complete your profile to buy vouchers.');
      return;
    }
    if (isGoalFlow(user) && (!user.isRegistrationComplete || !user.isProfileComplete)) {
      toast.error('Before you buy, finish a short profile.');
      return;
    }
    setSelectedOffer({
      ...offer,
      business,
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen bg-white p-6">
        <button onClick={() => navigate('/shop')} className="flex items-center gap-1 text-sm text-gray-500 mb-6">
          <ArrowLeft size={16} /> Back to shop
        </button>
        <p className="text-gray-600 mb-6">This store is not available.</p>
        <button
          type="button"
          onClick={() => setRetryTick((n) => n + 1)}
          className="rounded-full px-6 py-2.5 text-sm font-medium text-white"
          style={{ backgroundColor: '#134074' }}
        >
          Retry
        </button>
      </div>
    );
  }

  const hours = formatHours(business.operatingHours);
  const igHref = instagramUrl(business.instagram);
  const igLabel = instagramLabel(business.instagram);
  const webHref = websiteUrl(business.website);
  const mapsHref = business.googleMapsUrl?.trim() || null;
  const hasRating = business.googleRating != null;

  const ratingEl = hasRating ? (
    <span className="inline-flex items-center gap-1 text-sm font-medium text-gray-800">
      <Star size={14} className="fill-amber-400 text-amber-400" />
      {Number(business.googleRating).toFixed(1)}
      {business.googleReviewCount != null && (
        <span className="text-gray-500 font-normal">({business.googleReviewCount})</span>
      )}
    </span>
  ) : null;

  return (
    <div className="min-h-screen bg-white pb-24" style={{ fontFamily: "'Inter', sans-serif" }}>
      <div className="max-w-2xl mx-auto p-4">
        <button onClick={() => navigate('/shop')} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-900 mb-6">
          <ArrowLeft size={16} /> Shop
        </button>

        {posters.length > 0 && (
          <div className="relative mb-6 overflow-hidden rounded-2xl bg-gray-100 aspect-[16/9]">
            {posters.map((poster, i) => (
              <img
                key={i}
                src={poster}
                alt={`${displayName} poster ${i + 1}`}
                loading={i === 0 ? 'eager' : 'lazy'}
                decoding="async"
                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                  i === posterIndex ? 'opacity-100' : 'opacity-0'
                }`}
              />
            ))}
            {posters.length > 1 && (
              <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
                {posters.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    aria-label={`Show poster ${i + 1}`}
                    onClick={() => setPosterIndex(i)}
                    className={`w-2 h-2 rounded-full ${i === posterIndex ? 'bg-white' : 'bg-white/50'}`}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex items-start gap-4 mb-6">
          <div className="w-20 h-20 rounded-2xl bg-gray-100 border border-gray-200 overflow-hidden flex items-center justify-center shrink-0">
            {business.logo ? (
              <img src={business.logo} alt={displayName} loading="lazy" decoding="async" className="w-full h-full object-contain" />
            ) : (
              <span className="text-3xl font-semibold text-gray-400">{(displayName || 'S').charAt(0)}</span>
            )}
          </div>
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-widest text-gray-400">{business.category || 'Merchant'}</p>
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 mt-0.5 break-words">{displayName}</h1>
            {ratingEl && (
              mapsHref ? (
                <a href={mapsHref} target="_blank" rel="noreferrer" className="mt-1 inline-flex hover:opacity-80">
                  {ratingEl}
                </a>
              ) : (
                <div className="mt-1">{ratingEl}</div>
              )
            )}
          </div>
        </div>

        {business.description ? (
          <p className="text-sm sm:text-base text-gray-600 leading-relaxed mb-6 whitespace-pre-wrap">
            {business.description}
          </p>
        ) : null}

        <div className="flex flex-col gap-2 text-sm text-gray-600 mb-8">
          {business.address && (
            mapsHref ? (
              <a href={mapsHref} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-gray-900 hover:underline">
                <MapPin size={16} className="text-gray-400 shrink-0" /> {business.address}
              </a>
            ) : (
              <p className="flex items-center gap-2"><MapPin size={16} className="text-gray-400 shrink-0" /> {business.address}</p>
            )
          )}
          {(business.municipality || business.wardNumber) && (
            <p className="flex items-center gap-2">
              <MapPin size={16} className="text-gray-400 shrink-0" />
              {[business.municipality, business.wardNumber ? `Ward ${business.wardNumber}` : ''].filter(Boolean).join(', ')}
            </p>
          )}
          {business.phone && (
            <p className="flex items-center gap-2"><Phone size={16} className="text-gray-400" /> {business.phone}</p>
          )}
          {hours && (
            <p className="flex items-center gap-2"><Clock size={16} className="text-gray-400" /> {hours}</p>
          )}
          {business.operatingDays?.length > 0 && (
            <p className="text-xs text-gray-400 pl-6">{business.operatingDays.join(', ')}</p>
          )}
          {igHref && (
            <a href={igHref} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-gray-900 hover:underline break-all">
              <Instagram size={16} className="text-gray-400 shrink-0" /> {igLabel}
            </a>
          )}
          {webHref && (
            <a href={webHref} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-gray-900 hover:underline break-all">
              <Globe size={16} className="text-gray-400 shrink-0" /> {business.website.replace(/^https?:\/\//i, '')}
            </a>
          )}
        </div>

        <h2 className="text-lg font-semibold text-gray-900 mb-3">Offers</h2>
        {offers.length === 0 ? (
          <p className="text-sm text-gray-500">No offers available right now.</p>
        ) : (
          <div className="flex flex-col gap-3">
            {offers.map((offer) => (
              <button
                key={offer._id}
                type="button"
                onClick={() => handleRedeem(offer)}
                className="text-left border border-gray-200 rounded-2xl p-4 hover:border-gray-400 transition-colors"
              >
                <p className="font-medium text-gray-900">{offer.title}</p>
                {offer.description && <p className="text-sm text-gray-500 mt-1">{offer.description}</p>}
                <p className="text-sm text-gray-600 mt-2">
                  {discountLabel(offer)} · {offer.creditsRequired} credits
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {selectedOffer && (
        <VoucherRedeemModal
          offer={selectedOffer}
          receivedVia="merchant"
          userCredits={userCredits}
          goal={goal}
          slotOpen={slotOpen}
          slotAt={slotAt}
          nextDiscountPercent={nextDiscountPercent}
          showGoalActions={Boolean(user) && !user.limitedSession}
          onGoalSet={(nextGoal, meta) => {
            setGoal(nextGoal);
            setSlotOpen(meta?.slotOpen === true);
            setSlotAt(meta?.slotAt || null);
            setNextDiscountPercent(Number(meta?.nextDiscountPercent) || 15);
            toast.success(GOAL_SET_TOAST);
          }}
          onClose={() => setSelectedOffer(null)}
          onSuccess={() => setSelectedOffer(null)}
        />
      )}
    </div>
  );
}
