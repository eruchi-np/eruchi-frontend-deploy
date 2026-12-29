import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import OnboardingShell from "../../components/onboarding/OnboardingShell";
import { userAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import { isGoalFlow } from "../../utils/onboardingGate";
import cinemaIcon from "../../assets/goal-icons/category-cinema.svg";
import ecommerceIcon from "../../assets/goal-icons/category-ecommerce.svg";
import onlineFoodIcon from "../../assets/goal-icons/category-online-food.svg";
import gymIcon from "../../assets/goal-icons/category-gym-fitness.svg";
import handmadeIcon from "../../assets/goal-icons/category-handmade.svg";
import salonIcon from "../../assets/goal-icons/category-salon-spa.svg";
import sportsIcon from "../../assets/goal-icons/category-sports.svg";
import cafeIcon from "../../assets/goal-icons/category-cafe-bakery.svg";
import restaurantIcon from "../../assets/goal-icons/category-restaurant.svg";
import otherIcon from "../../assets/goal-icons/category-other.svg";
import tickIcon from "../../assets/goal-icons/tick.svg";
import { COPY_LINKS, ERROR_TEXT, PILL_BLUE, PILL_LG, TITLE } from "../../components/onboarding/onboardingStyles";

const CATEGORY_ICONS = {
  Cinema: cinemaIcon,
  eCommerce: ecommerceIcon,
  "Food from a social media seller": onlineFoodIcon,
  "Gym, fitness": gymIcon,
  "Handmade goods from a social media seller": handmadeIcon,
  "Salon, barber or spa": salonIcon,
  "Sports entertainment": sportsIcon,
  "Cafe, coffee shop, chiya pasal or bakery": cafeIcon,
  Restaurants: restaurantIcon,
  Other: otherIcon,
};

function MaskIcon({ src, className }) {
  return (
    <span
      className={`inline-block shrink-0 bg-current ${className}`}
      style={{
        WebkitMaskImage: `url(${src})`,
        maskImage: `url(${src})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
      aria-hidden="true"
    />
  );
}

const OnboardingCategories = () => {
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const [choices, setChoices] = useState([]);
  const [selected, setSelected] = useState(user?.goalCategories || []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user?.firstGoalSet) {
      navigate("/standalone-surveys", { replace: true });
      return undefined;
    }
    let cancel = false;
    userAPI.getOnboardingCategories({ skipErrorToast: true })
      .then((res) => {
        if (!cancel) setChoices(res.data?.data?.categories || []);
      })
      .catch((err) => {
        if (!cancel) setError(err.response?.data?.message || "Could not load categories.");
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, [user?.firstGoalSet, navigate]);

  const toggle = (key) => {
    setError("");
    setSelected((current) => {
      if (current.includes(key)) return current.filter((item) => item !== key);
      if (current.length >= 3) return current;
      return [...current, key];
    });
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (selected.length < 1) return;
    setSaving(true);
    setError("");
    try {
      await userAPI.saveOnboardingCategories(selected);
      await refreshUser();
      // New goal funnel → 25% first-goal screen. Classic/existing → 15% GoalPicker.
      navigate(
        isGoalFlow(user) && !user?.firstGoalSet ? "/onboarding/goal" : "/goal",
        { replace: true }
      );
    } catch (err) {
      setError(err.response?.data?.message || "Could not save those categories.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <OnboardingShell footer={false}>
      <div className="onboard-card bg-white">
        <h1 data-ob="title" className={TITLE}>Where would you like a discount?</h1>
        <p data-ob="copy" className={COPY_LINKS}>Pick up to 3. We will show you the best voucher from each.</p>
        {loading ? (
          <div className="flex min-h-[20vh] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#0c1520]" />
          </div>
        ) : (
          <form className="flex flex-col gap-4" onSubmit={onSubmit}>
            <div
              className="flex flex-col gap-2"
              role="group"
              aria-label="Merchant categories"
            >
              {choices.map((choice) => {
                const on = selected.includes(choice.key);
                const locked = !on && selected.length >= 3;
                const iconSrc = CATEGORY_ICONS[choice.key] || otherIcon;
                return (
                  <button
                    key={choice.key}
                    type="button"
                    className={`flex w-full items-center justify-between gap-3 rounded-2xl border-[1.5px] px-4 py-3.5 text-left text-base font-semibold ${
                      on
                        ? "border-[#3399ff] bg-[#f3f8ff] text-[#0c1520]"
                        : "border-[#e4e8ee] bg-white text-[#0c1520]"
                    } ${locked ? "cursor-default opacity-40" : "cursor-pointer"}`}
                    aria-pressed={on}
                    disabled={locked}
                    onClick={() => toggle(choice.key)}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <MaskIcon
                        src={iconSrc}
                        className={`h-5 w-5 ${on ? "text-[#3399ff]" : "text-[#5b6470]"}`}
                      />
                      <span className="truncate">{choice.label}</span>
                    </span>
                    <span
                      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-[1.5px] ${
                        on
                          ? "border-[#3399ff] bg-[#3399ff] text-[#0c1520]"
                          : "border-[#c5cad1] bg-white text-transparent"
                      }`}
                      aria-hidden="true"
                    >
                      {on ? <MaskIcon src={tickIcon} className="h-4 w-4 text-white" /> : null}
                    </span>
                  </button>
                );
              })}
            </div>
            {!choices.length && !error ? (
              <p className={COPY_LINKS}>
                None of the categories have a voucher of 150 Ruchi Credits or more right now.
              </p>
            ) : null}
            {error && <p className={ERROR_TEXT}>{error}</p>}
            <div className="mt-[18px] flex flex-col gap-3">
              <div className="flex flex-col gap-2">
                <div className="grid h-1 grid-cols-3 gap-1.5" aria-hidden="true">
                  {[0, 1, 2].map((slot) => (
                    <i
                      key={slot}
                      className={`block h-full rounded-full ${
                        slot < selected.length ? "bg-[#3399ff]" : "bg-[#e6e8eb]"
                      }`}
                    />
                  ))}
                </div>
                <p className="m-0 text-sm font-semibold text-[#5b6470]">
                  {selected.length ? `${selected.length} of 3 picked` : "Pick up to 3"}
                </p>
              </div>
              <button
                type="submit"
                className={`${PILL_LG} ${PILL_BLUE}`}
                disabled={saving || selected.length < 1}
              >
                {saving ? "Saving..." : selected.length ? "Show vouchers" : "Pick at least one"}
              </button>
            </div>
          </form>
        )}
      </div>
    </OnboardingShell>
  );
};

export default OnboardingCategories;
