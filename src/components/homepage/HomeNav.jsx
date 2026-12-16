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
import "./homepage.css";
import "../gold/gold.css";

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
    "home-nav",
    isOverlay ? "home-nav-overlay" : "home-nav-page",
    isOverlay && scrolled ? "is-scrolled" : "",
    menuOpen ? "is-open" : "",
    sidebarOffset ? "home-nav-sidebar-offset" : "",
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
        <div className="home-nav-inner">
          <Link to={isBusiness ? "/business/dashboard" : "/"} className="justify-self-start">
            <img
              src="/logo-mark.png"
              alt="eRuchi"
              className={`home-logo ${lightNav ? "home-logo-light" : ""}`}
            />
          </Link>

          <nav className="home-nav-links">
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
                <Link to="/" style={{ color: linkColor }}>
                  Home
                </Link>
                <Link to="/shop" onClick={() => window.scrollTo(0, 0)} style={{ color: linkColor }}>
                  Rewards
                </Link>
                <Link to="/gold-rewards" onClick={() => window.scrollTo(0, 0)} style={{ color: linkColor }}>
                  Gold Rewards
                </Link>
                <button
                  type="button"
                  onClick={goSurveys}
                  style={{ color: linkColor }}
                  className="uppercase tracking-[0.16em] text-[12px] font-semibold"
                >
                  Surveys
                </button>
                {isAdmin && (
                  <Link to={adminHomePath(user?.role)} style={{ color: linkColor }}>
                    Admin
                  </Link>
                )}
              </>
            )}
          </nav>

          <div className="home-nav-end">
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
                className={`home-nav-avatar ${lightNav ? "home-nav-avatar-light" : "home-nav-avatar-dark"}`}
                aria-label="Profile"
              >
                <span className="home-nav-avatar-letter">{avatarLetter}</span>
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onCta}
                  className={`home-pill home-pill-sm ${lightNav ? "home-pill-white" : "home-pill-navy"}`}
                >
                  Get Started
                </button>
                <button
                  type="button"
                  onClick={goLogin}
                  className={`home-pill home-pill-sm ${lightNav ? "home-pill-ghost-light" : "home-pill-ghost"}`}
                >
                  Login
                </button>
              </>
            )}
            {showMenuButton ? (
              <button
                type="button"
                className="home-menu-btn"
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
        <div className="home-drawer">
          <div className="flex items-center justify-between mb-6">
            <img src="/logo-mark.png" alt="eRuchi" className="h-8 w-auto" />
            <button type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>
              <X size={26} />
            </button>
          </div>
          {isBusiness ? (
            <>
              <Link to="/business/dashboard" onClick={() => setMenuOpen(false)}>
                Dashboard
              </Link>
              <Link to="/business/scan" onClick={() => setMenuOpen(false)}>
                Scan
              </Link>
              <Link to="/business/profile" onClick={() => setMenuOpen(false)}>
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
              <Link to="/" onClick={() => setMenuOpen(false)}>
                Home
              </Link>
              <Link to="/shop" onClick={() => { setMenuOpen(false); window.scrollTo(0, 0); }}>
                Rewards
              </Link>
              <Link to="/gold-rewards" onClick={() => { setMenuOpen(false); window.scrollTo(0, 0); }}>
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
                <Link to={adminHomePath(user?.role)} onClick={() => setMenuOpen(false)}>
                  Admin
                </Link>
              )}
            </>
          )}
          <button
            type="button"
            className="home-pill home-pill-lg home-pill-blue mt-8 w-full"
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
              className="home-pill home-pill-lg home-pill-ghost mt-3 w-full"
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
