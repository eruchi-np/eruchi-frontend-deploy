import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { trackEvent } from "../../utils/visitorEvents";
import { adminHomePath, isStaffAdmin } from "../../utils/adminRoles";
import { businessAPI } from "../../services/api";
import NavPushBell from "../notifications/NavPushBell";
import BalanceChip from "../gold/BalanceChip";
import BalancesSheet from "../gold/BalancesSheet";

const NAV_LINK =
  "cursor-pointer border-0 bg-transparent p-0 text-[12px] font-semibold uppercase tracking-[0.16em] transition-opacity duration-200 [font-family:inherit] [transition-timing-function:ease] hover:opacity-[0.72]";

const PILL =
  "inline-flex cursor-pointer appearance-none items-center justify-center rounded-[999px] border-0 text-[12px] font-bold uppercase leading-none tracking-[0.12em] no-underline transition-[transform,box-shadow,background-color,color] duration-[250ms] [transition-timing-function:ease] hover:-translate-y-px active:translate-y-0 active:scale-[0.98]";
const PILL_SM = `${PILL} h-[42px] px-[22px]`;
const PILL_LG = `${PILL} h-[50px] px-[28px]`;
const PILL_WHITE = "bg-white text-[#0c1520] [box-shadow:0_8px_24px_rgba(12,21,32,0.12)]";
const PILL_NAVY = "bg-[#0c1520] text-white";
const PILL_BLUE =
  "bg-[#3399ff] text-[#0c1520] hover:shadow-[0_10px_24px_rgba(51,153,255,0.28)]";
const PILL_GHOST = "bg-transparent text-[#0c1520] hover:bg-[#f4f6f8]";
const PILL_GHOST_LIGHT = "bg-transparent text-white hover:bg-[rgba(255,255,255,0.12)]";

const DRAWER_LINK =
  "border-b border-[#f1f3f5] px-1 py-[14px] text-[14px] font-semibold uppercase tracking-[0.12em] text-[#0c1520]";

export default function HomeNav({ variant = "page", sidebarOffset = false }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { user, loading } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [balancesOpen, setBalancesOpen] = useState(false);
  const balanceChipRef = useRef(null);
  const waitingOnSession =
    loading && typeof window !== "undefined" && Boolean(localStorage.getItem("access_token"));
  const isLoggedIn = Boolean(user) || waitingOnSession;
  const isAdmin = isStaffAdmin(user?.role);
  const isOverlay = variant === "overlay";
  const isBusiness = variant === "business";
  const lightNav = isOverlay && !scrolled && !menuOpen;
  const linkColor = lightNav ? "#fff" : "#0c1520";
  const showBalances = Boolean(user) && !isBusiness;
  // Logged-in users get everything from the bottom nav; logged-out phones still need Login in the menu.
  const showMenuButton = !showBalances || isAdmin;

  const closeBalances = useCallback(() => {
    setBalancesOpen(false);
    balanceChipRef.current?.focus();
  }, []);

  const buyReward = () => {
    setBalancesOpen(false);
    trackEvent("cta_click", "/shop");
    navigate("/shop");
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    if (!isOverlay) {
      setScrolled(false);
      return undefined;
    }
    const onScroll = () => {
      // Auth/onboarding skies are short (~160–240px). Using the home hero
      // threshold (~62vh) leaves the transparent overlay nav floating over
      // the white form after the sky has scrolled away.
      const shortSkyPaths = new Set([
        "/signup",
        "/login",
        "/email-verification",
        "/complete-basic-info",
        "/complete-profile",
        "/additional-profile",
        "/refresh-profile",
        "/refresh-additional-profile",
        "/sec-profile",
        "/profile",
        "/gold-rewards",
      ]);
      const threshold = shortSkyPaths.has(pathname) ? 120 : window.innerHeight * 0.62;
      setScrolled(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isOverlay, pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  const goStarted = () => {
    trackEvent("cta_click", "/get_started");
    navigate("/signup");
  };

  const goLogin = () => {
    trackEvent("cta_click", "/login");
    navigate("/login");
  };

  const goProfile = () => {
    trackEvent("cta_click", "/profile");
    navigate(isBusiness ? "/business/profile" : "/profile");
  };

  const logoutBusiness = async () => {
    try {
      await businessAPI.logout();
      localStorage.removeItem("is_business");
      localStorage.removeItem("business_name");
      window.dispatchEvent(new Event("authChange"));
      navigate("/login");
    } catch (error) {
      console.error(error);
    }
  };

  const businessLinkActive = (to) => {
    if (to === "/business/dashboard") return pathname === to;
    if (to === "/business/profile") {
      return pathname.startsWith("/business/profile") || pathname.startsWith("/business/vouchers");
    }
    return pathname === to || pathname.startsWith(`${to}/`);
  };

  const goSurveys = () => {
    trackEvent("cta_click", "/surveys");
    navigate(isLoggedIn ? "/standalone-surveys" : "/signup");
  };

  const headerClass = [
    "top-0 left-0 right-0 z-[60] w-full transition-[background-color,box-shadow,backdrop-filter] duration-[350ms] [transition-timing-function:ease]",
    isOverlay
      ? scrolled || menuOpen
        ? "fixed bg-[rgba(255,255,255,0.96)] shadow-[0_1px_0_rgba(12,21,32,0.06)] backdrop-blur-[18px]"
        : "fixed bg-transparent [box-shadow:none] [backdrop-filter:none] [-webkit-backdrop-filter:none]"
      : "sticky bg-[rgba(255,255,255,0.72)] backdrop-blur-[18px]",
    sidebarOffset ? "min-[1024px]:left-[18rem] min-[1024px]:w-auto" : "",
  ]
    .filter(Boolean)
    .join(" ");

  const ctaLabel = isLoggedIn || isBusiness ? "Profile" : "Get Started";
  const onCta = isLoggedIn || isBusiness ? goProfile : goStarted;
  const avatarLetter = (
    user?.firstName ||
    user?.username ||
    (typeof window !== "undefined" ? localStorage.getItem("business_name") : "") ||
    (typeof window !== "undefined" ? localStorage.getItem("username") : "") ||
    "U"
  )
    .trim()
    .charAt(0)
    .toUpperCase() || "U";

  return (
    <>
      <header className={headerClass}>
        <div className={`home-nav-inner mx-auto grid max-w-[1180px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-[28px] py-[18px] max-[1024px]:grid-cols-[1fr_auto]${showBalances ? " max-[640px]:px-[16px]" : ""}`}>
          <Link to={isBusiness ? "/business/dashboard" : "/"} className="justify-self-start">
            <img
              src="/logo-mark.png"
              alt="eRuchi"
              className={`h-[34px] w-auto transition-[filter] duration-300 [transition-timing-function:ease] ${
                lightNav
                  ? "[filter:brightness(0)_invert(1)_drop-shadow(0_1px_10px_rgba(0,0,0,0.18))]"
                  : ""
              }`}
            />
          </Link>

          <nav className="flex items-center justify-center gap-[36px] max-[1024px]:hidden">
            {isBusiness ? (
              <>
                {[
                  ["/business/dashboard", "Dashboard"],
                  ["/business/scan", "Scan"],
                  ["/business/profile", "Profile"],
                ].map(([to, label]) => (
                  <Link
                    key={to}
                    to={to}
                    className={NAV_LINK}
                    style={{
                      color: linkColor,
                      opacity: businessLinkActive(to) ? 1 : 0.5,
                    }}
                  >
                    {label}
                  </Link>
                ))}
              </>
            ) : (
              <>
                <Link to="/" className={NAV_LINK} style={{ color: linkColor }}>
                  Home
                </Link>
                <Link to="/shop" onClick={() => window.scrollTo(0, 0)} className={NAV_LINK} style={{ color: linkColor }}>
                  Rewards
                </Link>
                <Link to="/gold-rewards" onClick={() => window.scrollTo(0, 0)} className={NAV_LINK} style={{ color: linkColor }}>
                  Gold Rewards
                </Link>
                <button
                  type="button"
                  onClick={goSurveys}
                  style={{ color: linkColor }}
                  className={NAV_LINK}
                >
                  Surveys
                </button>
                {isAdmin && (
                  <Link to={adminHomePath(user?.role)} className={NAV_LINK} style={{ color: linkColor }}>
                    Admin
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="flex items-center justify-end gap-2">
            {isBusiness && (
              <button
                type="button"
                onClick={logoutBusiness}
                className="hidden lg:inline text-[12px] font-semibold tracking-[0.16em] uppercase text-[#0c1520]/70 hover:text-[#0c1520]"
              >
                Log out
              </button>
            )}
            {showBalances ? (
              <BalanceChip
                ref={balanceChipRef}
                credits={user.credits}
                gold={user.gold}
                light={lightNav}
                open={balancesOpen}
                onOpen={() => setBalancesOpen(true)}
              />
            ) : null}
            {isLoggedIn && !isBusiness ? <NavPushBell light={lightNav} /> : null}
            {isLoggedIn || isBusiness ? (
              <button
                type="button"
                onClick={onCta}
                className={`inline-flex h-[42px] w-[42px] cursor-pointer items-center justify-center rounded-full border-[1.5px] border-solid p-0 transition-[transform,background-color,border-color,color] duration-200 [transition-timing-function:ease] hover:-translate-y-px ${
                  lightNav
                    ? "border-[rgba(255,255,255,0.92)] bg-transparent text-white"
                    : "border-[#0c1520] bg-[#0c1520] text-white"
                }`}
                aria-label="Profile"
              >
                <span className="text-[16px] font-bold uppercase leading-none tracking-normal [font-family:Inter,'Helvetica_Neue',Helvetica,sans-serif]">
                  {avatarLetter}
                </span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onCta}
                  className={`${PILL_SM} max-[640px]:hidden ${lightNav ? PILL_WHITE : PILL_NAVY}`}
                >
                  Get Started
                </button>
                <button
                  type="button"
                  onClick={goLogin}
                  className={`${PILL_SM} max-[640px]:hidden ${lightNav ? PILL_GHOST_LIGHT : PILL_GHOST}`}
                >
                  Login
                </button>
              </>
            )}
            {showMenuButton ? (
              <button
                type="button"
                className="hidden cursor-pointer border-0 bg-transparent p-1 max-[1024px]:inline-flex"
                aria-label="Open menu"
                onClick={() => setMenuOpen(true)}
                style={{ color: linkColor }}
              >
                <Menu size={26} />
              </button>
            ) : null}
          </div>
        </div>
      </header>

      {showBalances ? (
        <BalancesSheet
          open={balancesOpen}
          credits={user.credits}
          gold={user.gold}
          onClose={closeBalances}
          onBuy={buyReward}
        />
      ) : null}

      {menuOpen && (
        <div className="fixed inset-0 z-[70] flex flex-col gap-2 bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <img src="/logo-mark.png" alt="eRuchi" className="h-8 w-auto" />
            <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
              <X size={26} />
            </button>
          </div>
          {isBusiness ? (
            <>
              <Link to="/business/dashboard" className={DRAWER_LINK} onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
              <Link to="/business/scan" className={DRAWER_LINK} onClick={() => setMenuOpen(false)}>
                Scan
              </Link>
              <Link to="/business/profile" className={DRAWER_LINK} onClick={() => setMenuOpen(false)}>
                Profile
              </Link>
              <button
                type="button"
                className="text-left py-3.5 border-b border-[#f1f3f5] font-semibold tracking-[0.12em] uppercase text-sm text-[#0c1520]"
                onClick={() => {
                  setMenuOpen(false);
                  logoutBusiness();
                }}
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link to="/" className={DRAWER_LINK} onClick={() => setMenuOpen(false)}>
                Home
              </Link>
              <Link to="/shop" className={DRAWER_LINK} onClick={() => { setMenuOpen(false); window.scrollTo(0, 0); }}>
                Rewards
              </Link>
              <Link to="/gold-rewards" className={DRAWER_LINK} onClick={() => { setMenuOpen(false); window.scrollTo(0, 0); }}>
                Gold Rewards
              </Link>
              <button
                type="button"
                className="text-left py-3.5 border-b border-[#f1f3f5] font-semibold tracking-[0.12em] uppercase text-sm"
                onClick={() => {
                  setMenuOpen(false);
                  goSurveys();
                }}
              >
                Surveys
              </button>
              {isAdmin && (
                <Link to={adminHomePath(user?.role)} className={DRAWER_LINK} onClick={() => setMenuOpen(false)}>
                  Admin
                </Link>
              )}
            </>
          )}
          <button
            type="button"
            className={`${PILL_LG} ${PILL_BLUE} mt-8 w-full`}
            onClick={() => {
              setMenuOpen(false);
              onCta();
            }}
          >
            {ctaLabel}
          </button>
          {!isLoggedIn && !isBusiness && (
            <button
              type="button"
              className={`${PILL_LG} ${PILL_GHOST} mt-3 w-full`}
              onClick={() => {
                setMenuOpen(false);
                goLogin();
              }}
            >
              Login
            </button>
          )}
        </div>
      )}
    </>
  );
}
