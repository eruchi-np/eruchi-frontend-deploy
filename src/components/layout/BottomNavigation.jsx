import React, { useEffect, useState } from 'react';
import { Home, User, ClipboardList, ShoppingBag, QrCode, LayoutDashboard, Store, Banknote } from 'lucide-react';
import GoldNavIcon from '../gold/GoldNavIcon';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { voucherAPI } from '../../services/api';
import { goalFunnelPath, isGoalFlow, isProfileOnboardingLocked } from '../../utils/onboardingGate';
import { rewardsAttention, rewardsDotVisible } from '../../utils/voucherGoal';

const BusinessBottomNavigation = () => {
  const location = useLocation();

  const isDashboard = location.pathname === '/business/dashboard';
  const isScan = location.pathname === '/business/scan';
  const isVouchers = location.pathname.startsWith('/business/vouchers');
  const isSettlement = location.pathname.startsWith('/business/settlement');

  return (
    <nav className="fixed block md:hidden bottom-0 z-50 left-0 right-0 bg-white border-t border-gray-200 px-2 sm:px-4 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <ul className="flex justify-between items-end gap-1">
        <Link to="/business/dashboard" className="flex-1 min-w-0">
          <li className="flex flex-col items-center pb-1">
            <button type="button" className={`p-1 rounded-full focus:outline-none ${isDashboard ? 'text-blue-600' : 'text-gray-500'}`}>
              <LayoutDashboard size={22} />
            </button>
            <span className={`text-[10px] sm:text-xs mt-1 truncate ${isDashboard ? 'text-blue-600' : 'text-gray-500'}`}>Dashboard</span>
          </li>
        </Link>

        <Link to="/business/settlement" className="flex-1 min-w-0">
          <li className="flex flex-col items-center pb-1">
            <button type="button" className={`p-1 rounded-full focus:outline-none ${isSettlement ? 'text-blue-600' : 'text-gray-500'}`}>
              <Banknote size={22} />
            </button>
            <span className={`text-[10px] sm:text-xs mt-1 truncate ${isSettlement ? 'text-blue-600' : 'text-gray-500'}`}>Settlement</span>
          </li>
        </Link>

        <Link to="/business/scan" className="flex-1 min-w-0">
          <li className="flex flex-col items-center" style={{ marginBottom: '12px' }}>
            <div className={`w-14 h-14 sm:w-16 sm:h-16 rounded-full flex items-center justify-center shadow-lg -mt-8 border-4 border-white ${isScan ? 'bg-blue-600' : 'bg-gray-900'}`}>
              <QrCode size={26} className="text-white" />
            </div>
            <span className={`text-[10px] sm:text-xs mt-1 ${isScan ? 'text-blue-600' : 'text-gray-500'}`}>Scan</span>
          </li>
        </Link>

        <Link to="/business/vouchers" className="flex-1 min-w-0">
          <li className="flex flex-col items-center pb-1">
            <button type="button" className={`p-1 rounded-full focus:outline-none ${isVouchers ? 'text-blue-600' : 'text-gray-500'}`}>
              <Store size={22} />
            </button>
            <span className={`text-[10px] sm:text-xs mt-1 truncate ${isVouchers ? 'text-blue-600' : 'text-gray-500'}`}>Vouchers</span>
          </li>
        </Link>
      </ul>
    </nav>
  );
};

const BottomNavigation = () => {
  const location = useLocation();
  const { user } = useAuth();
  const [rewardsDot, setRewardsDot] = useState(false);

  useEffect(() => {
    if (!user) {
      setRewardsDot(false);
      return undefined;
    }
    const onShop =
      location.pathname === "/shop" || location.pathname.startsWith("/shop/");
    if (onShop) {
      setRewardsDot(false);
      return undefined;
    }
    let cancel = false;
    const refresh = () => {
      voucherAPI.getGoal({ skipErrorToast: true, skipAuthRedirect: true })
        .then((res) => {
          if (cancel) return;
          const reason = rewardsAttention(res.data?.goal, res.data?.slotOpen, res.data?.slotAt);
          setRewardsDot(rewardsDotVisible(reason));
        })
        .catch(() => {
          if (!cancel) setRewardsDot(false);
        });
    };
    refresh();
    const onSeen = () => setRewardsDot(false);
    window.addEventListener("eruchi-rewards-dot", onSeen);
    return () => {
      cancel = true;
      window.removeEventListener("eruchi-rewards-dot", onSeen);
    };
  }, [user, location.pathname]);

  if (location.pathname.startsWith('/brand') || location.pathname === '/business/onboarding' || location.pathname === '/for-business') {
    return null;
  }

  if (location.pathname.startsWith('/business')) {
    return <BusinessBottomNavigation />;
  }

  // Admin surfaces use top nav / desktop chrome — keep the member bottom bar off them.
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  if (
    isProfileOnboardingLocked(user) ||
    location.pathname.startsWith('/onboarding/') ||
    location.pathname === '/goal' ||
    location.pathname === '/complete-basic-info' ||
    location.pathname === '/complete-profile' ||
    location.pathname === '/refresh-profile' ||
    location.pathname === '/refresh-additional-profile' ||
    location.pathname === '/email-verification' ||
    location.pathname.startsWith('/verify-email') ||
    location.pathname === '/sec-profile' ||
    location.pathname === '/sec-profile/refresh' ||
    location.pathname === '/sec-profile/edit' ||
    goalFunnelPath(user)
  ) {
    return null;
  }

  const navItems = [
    { path: '/gold-rewards', icon: <GoldNavIcon size={24} />, label: 'Gold Rewards', gold: true },
    { path: '/shop', icon: <ShoppingBag size={24} />, label: 'Rewards' },
    { path: '/', icon: <Home size={24} />, label: 'Home' },
    { path: '/standalone-surveys', icon: <ClipboardList size={24} />, label: 'Surveys', requiresProfile: true },
    { path: '/profile', icon: <User size={24} />, label: 'Profile' },
  ];

  return (
    <nav className="fixed block md:hidden bottom-0 z-50 left-0 right-0 bg-white border-t border-gray-400 px-1 sm:px-3 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))]">
      <ul className="flex justify-between items-center gap-0.5">
        {navItems.filter((item) => {
          if (!item.requiresProfile) return true;
          if (user?.isProfileComplete) return true;
          return isGoalFlow(user) && user?.firstGoalSet;
        }).map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className="min-w-0 flex-1 relative"
            onClick={() => {
              if (item.path === "/shop") {
                setRewardsDot(false);
                window.scrollTo(0, 0);
              }
            }}
          >
            <NavItem
              icon={item.icon}
              label={item.label}
              dot={item.path === "/shop" && rewardsDot}
              gold={item.gold}
              isActive={location.pathname === item.path || location.pathname.startsWith(item.path + '/')}
            />
          </Link>
        ))}
      </ul>
    </nav>
  );
};

const NavItem = ({ icon, label, isActive, dot = false, gold = false }) => {
  const idleColor = gold ? 'text-[#b57a00]' : 'text-gray-600';
  return (
    <li className="relative flex flex-col bg-white text-black items-center min-w-0">
      {dot ? <span className="absolute right-[18px] top-[2px] h-[10px] w-[10px] rounded-full bg-[#2efdd4] shadow-[0_0_0_2px_#fff]" aria-label="Something is waiting" /> : null}
      <button className={`p-1 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-200 ${
        isActive ? 'text-blue-600' : `${idleColor} hover:bg-gray-100`
      }`}>
        {icon}
      </button>
      <span className={`text-[10px] sm:text-xs mt-0.5 truncate max-w-full px-0.5 ${isActive ? 'text-blue-600' : 'text-gray-600'}`}>
        {label}
      </span>
    </li>
  );
};

export default BottomNavigation;