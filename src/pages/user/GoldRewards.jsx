import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Banknote, Smartphone, Ticket } from "lucide-react";
import toast from "react-hot-toast";
import { voucherAPI } from "../../services/api";
import skyBg from "../../assets/home/sky.jpg";
import khaltiLogo from "../../assets/gold/khalti-partner.png";
import CurrencyIcon from "../../components/gold/CurrencyIcon";
import { formatAmount } from "../../components/gold/goldFormat";
import { goldPrice, groupGoldOffers } from "../../components/gold/goldSections";
import { GOLD_REWARDS_SAMPLE } from "../../components/gold/goldRewardsSample";
import "../../components/homepage/homepage.css";
import "../../components/gold/gold.css";

function RowTile({ kind, offer }) {
  if (kind === "credits") return <CurrencyIcon kind="credits" size={32} />;
  if (kind === "cashout") return <Banknote size={24} strokeWidth={1.75} />;
  if (kind === "topup") return <Smartphone size={24} strokeWidth={1.75} />;
  const logo = offer.business?.logo;
  return logo ? <img src={logo} alt="" className="gold-row-logo" /> : <Ticket size={24} strokeWidth={1.75} />;
}

function RewardRow({ kind, offer }) {
  const price = goldPrice(offer);
  const merchant = kind === "voucher" ? offer.business?.brandName || offer.business?.name : "";
  return (
    <button
      type="button"
      className="gold-row"
      aria-label={`${offer.title}${merchant ? ` at ${merchant}` : ""}, ${formatAmount(price)} Ruchi Gold`}
      onClick={() => toast("Redeeming Ruchi Gold isn't available yet.", { id: "gold-redeem" })}
    >
      <span className="gold-row-tile">
        <RowTile kind={kind} offer={offer} />
      </span>
      <span className="gold-row-text">
        <span className="gold-row-amount">{offer.title}</span>
        {merchant ? <span className="gold-row-merchant">{merchant}</span> : null}
      </span>
      <span className="gold-price">
        <CurrencyIcon kind="gold" size={22} />
        {formatAmount(price)}
      </span>
    </button>
  );
}

function ComingSoon() {
  return (
    <div className="gold-soon">
      <CurrencyIcon kind="gold" size={240} labelled className="gold-soon-glyph" />
      <p className="gold-soon-title">Coming soon.</p>
      <p className="gold-soon-copy">Any guess what they'll be?</p>
    </div>
  );
}

export default function GoldRewards() {
  const { search } = useLocation();
  const preview = import.meta.env.DEV && new URLSearchParams(search).get("preview") === "catalog";
  const [offers, setOffers] = useState(null);
  const [failed, setFailed] = useState(false);
  const [retryTick, setRetryTick] = useState(0);

  useEffect(() => {
    if (preview) {
      setOffers(GOLD_REWARDS_SAMPLE);
      setFailed(false);
      return undefined;
    }
    let cancelled = false;
    setOffers(null);
    setFailed(false);
    voucherAPI
      .getGoldOffers({ skipErrorToast: true, skipAuthRedirect: true })
      .then((res) => {
        if (!cancelled) setOffers(Array.isArray(res.data?.data) ? res.data.data : []);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [preview, retryTick]);

  const sections = groupGoldOffers(offers || []);
  const live = sections.length > 0;
  const loading = offers === null && !failed;

  return (
    <div className="home-page gold-page">
      <div className="gold-sky" style={{ "--sky": `url(${skyBg})` }}>
        <div className="home-hero-sky" aria-hidden="true" />
      </div>

      <main className="gold-main">
        <header className="gold-head">
          <h1>Gold Rewards</h1>
          <p>
            {live
              ? "Cash, mobile top-ups and Credits, for the people who keep showing up."
              : "Bigger rewards for the people who keep showing up."}
          </p>
        </header>

        {loading ? (
          <div className="gold-spinner" aria-label="Loading Gold Rewards" />
        ) : failed ? (
          <div className="gold-error">
            <p>Could not load Gold Rewards. Check your connection and try again.</p>
            <button
              type="button"
              className="home-pill home-pill-sm home-pill-navy"
              onClick={() => setRetryTick((n) => n + 1)}
            >
              Retry
            </button>
          </div>
        ) : live ? (
          <>
            <div className="gold-partner">
              <span>Official Payment Partner</span>
              <img src={khaltiLogo} alt="Khalti by IME" />
            </div>
            {sections.map((section) => (
              <section key={section.kind} className="gold-section" aria-labelledby={`gold-${section.kind}`}>
                <h2 id={`gold-${section.kind}`}>{section.title}</h2>
                {section.copy ? <p className="gold-section-copy">{section.copy}</p> : null}
                <div className="gold-rows">
                  {section.offers.map((offer) => (
                    <RewardRow key={offer._id} kind={section.kind} offer={offer} />
                  ))}
                </div>
              </section>
            ))}
          </>
        ) : (
          <ComingSoon />
        )}
      </main>
    </div>
  );
}
