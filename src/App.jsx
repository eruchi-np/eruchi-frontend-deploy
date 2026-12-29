import React, { useEffect, useRef, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import toast, { Toaster } from "react-hot-toast";

// Layout & Components
import HomeNav from './components/homepage/HomeNav';
import BottomNavigation from './components/layout/BottomNavigation';
import HomeFooter from './components/homepage/HomeFooter';
import LimitedSessionBanner from './components/layout/LimitedSessionBanner';
import ProtectedRoute from './components/layout/ProtectedRoute';
import OnboardingGate from './components/layout/OnboardingGate';
import AdminRoute from './components/layout/AdminRoute';
import ProfileCompletionGuard from './components/layout/ProfileCompletionGuard';
import BusinessProtectedRoute from './pages/business/BusinessProtectedRoutes';
import MerchantLayout from './components/business/MerchantLayout';
import ScrollToTop from './components/layout/ScrollToTop';
import BusinessAccessGuard from './components/layout/BusinessAccessGuard';
import RouteFallback from './components/ui/RouteFallback';
import { RouteErrorBoundary } from './components/layout/ErrorBoundary';
import usePageMeta from './hooks/usePageMeta';
import { getRouteMeta } from './utils/routeMeta';
import { rememberAcquisition } from './utils/acquisition';
import { rememberLandingVisit, rememberMailClick } from './utils/healthEvents';
import { identifyClarity, installClarity } from './utils/clarity';
import { useAuth } from './context/AuthContext';
import { isProfileOnboardingLocked } from './utils/onboardingGate';
import OneSignalBridge from './components/notifications/OneSignalBridge';
import PushPrompt from './components/notifications/PushPrompt';
import PwaPrompt from './components/notifications/PwaPrompt';
import GoalPrompt from './components/goal/GoalPrompt';

const Homepage = lazy(() => import('./pages/public/Homepage'));
const FAQs = lazy(() => import('./pages/public/FAQs.jsx'));
const Signup = lazy(() => import('./pages/auth/Signup'));
const Login = lazy(() => import('./pages/auth/Login'));
const LoginSuccess = lazy(() => import('./pages/auth/LoginSuccess'));
const MobileOAuthBridge = lazy(() => import('./pages/auth/MobileOAuthBridge'));
const SurveyTap = lazy(() => import('./pages/auth/SurveyTap'));
const Profile = lazy(() => import('./pages/user/Profile'));
const CompleteProfile = lazy(() => import('./pages/user/CompleteProfile'));
const CompleteBasicInfo = lazy(() => import('./pages/user/CompleteBasicInfo'));
const OnboardingBirthday = lazy(() => import('./pages/onboarding/OnboardingBirthday'));
const OnboardingCategories = lazy(() => import('./pages/onboarding/OnboardingCategories'));
const OnboardingGoal = lazy(() => import('./pages/onboarding/OnboardingGoal'));
const GoalPicker = lazy(() => import('./pages/user/GoalPicker'));
const EmailVerificationPending = lazy(() => import('./pages/auth/EmailVerificationPending'));
const VerifyEmail = lazy(() => import('./pages/auth/VerifyEmail'));
const StandaloneSurvey = lazy(() => import('./pages/survey/StandaloneSurvey.jsx'));
const StandaloneSurveys = lazy(() => import('./pages/survey/StandaloneSurveys.jsx'));
const MerchantFeedbackSurvey = lazy(() => import('./pages/survey/MerchantFeedbackSurvey.jsx'));
const MerchantFeedbackThanks = lazy(() => import('./pages/survey/MerchantFeedbackThanks.jsx'));
const MerchantFeedbackTooSoon = lazy(() => import('./pages/survey/MerchantFeedbackTooSoon.jsx'));
const MerchantFeedbackClaim = lazy(() => import('./pages/survey/MerchantFeedbackClaim.jsx'));
const SurveyComplete = lazy(() => import('./pages/survey/SurveyComplete.jsx'));
const DirectSurveyEntry = lazy(() => import('./pages/survey/DirectSurveyEntry.jsx'));
const SurveyAlreadyCompleted = lazy(() => import('./pages/survey/SurveyAlreadyCompleted.jsx'));
const TestSurvey = lazy(() => import('./pages/survey/TestSurvey.jsx'));
const TestSurveyThanks = lazy(() => import('./pages/survey/TestSurveyThanks.jsx'));
const SurveyHistory = lazy(() => import('./pages/user/SurveyHistory.jsx'));
const Shop = lazy(() => import('./pages/user/Shop.jsx'));
const GoldRewards = lazy(() => import('./pages/user/GoldRewards.jsx'));
const Vouchers = lazy(() => import('./pages/user/Vouchers'));
const VoucherDetail = lazy(() => import('./pages/user/VoucherDetail'));
const EditProfile = lazy(() => import('./pages/user/EditProfile'));
const Terms = lazy(() => import('./pages/public/Terms'));
const PrivacyPolicy = lazy(() => import('./pages/public/LegalNotice'));
const DeleteAccount = lazy(() => import('./pages/public/DeleteAccount'));
const SecProfile = lazy(() => import('./pages/user/SecProfile'));
const EditProfiles = lazy(() => import('./pages/user/EditProfiles'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const CreateSepSurvey = lazy(() => import('./pages/admin/sep-survey/CreateSepSurvey.jsx'));
const MerchantFeedbackResponses = lazy(() => import('./pages/admin/MerchantFeedbackResponses.jsx'));
const FifteenDaySurveyAdmin = lazy(() => import('./pages/admin/FifteenDaySurveyAdmin.jsx'));
const AdminBusinessManagement = lazy(() => import('./pages/admin/admin-business/AdminBusinessManagement.jsx'));
const AdminFaqManagement = lazy(() => import('./pages/admin/AdminFaqManagement.jsx'));
const AdminLeads = lazy(() => import('./pages/admin/AdminLeads.jsx'));
const AdminGoldPayouts = lazy(() => import('./pages/admin/AdminGoldPayouts.jsx'));
const ForBusiness = lazy(() => import('./pages/public/ForBusiness.jsx'));
const AdminHealth = lazy(() => import('./pages/admin/admin-health/AdminHealth.jsx'));
const AdminBrandTracker = lazy(() => import('./pages/admin/AdminBrandTracker.jsx'));
const InsightsAdminLayout = lazy(() => import('./pages/admin/insights/InsightsAdminLayout.jsx'));
const InsightsOverview = lazy(() => import('./pages/admin/insights/InsightsOverview.jsx'));
const InsightsCompanies = lazy(() => import('./pages/admin/insights/InsightsCompanies.jsx'));
const InsightsBrands = lazy(() => import('./pages/admin/insights/InsightsBrands.jsx'));
const InsightsUsers = lazy(() => import('./pages/admin/insights/InsightsUsers.jsx'));
const InsightsWeeks = lazy(() => import('./pages/admin/insights/InsightsWeeks.jsx'));
const InsightsReads = lazy(() => import('./pages/admin/insights/InsightsReads.jsx'));
const InsightsUsage = lazy(() => import('./pages/admin/insights/InsightsUsage.jsx'));
const BrandInsightsLayout = lazy(() => import('./pages/brand/BrandInsightsLayout.jsx'));
const BusinessScan = lazy(() => import('./pages/business/BusinessScan'));
const BusinessDashboard = lazy(() => import('./pages/business/BusinessDashboard'));
const BrandLogin = lazy(() => import('./pages/brand/BrandLogin'));
const BrandSignup = lazy(() => import('./pages/brand/BrandSignup'));
const BrandForgotPassword = lazy(() => import('./pages/brand/BrandForgotPassword'));
const BrandResetPassword = lazy(() => import('./pages/brand/BrandResetPassword'));
const BrandResetExpired = lazy(() => import('./pages/brand/BrandResetExpired'));
const BrandActivate = lazy(() => import('./pages/brand/BrandActivate'));
const BrandActivateInvalid = lazy(() => import('./pages/brand/BrandActivateInvalid'));
const BrandAccount = lazy(() => import('./pages/brand/BrandAccount'));
const BrandDashboard = lazy(() => import('./pages/brand/BrandDashboard'));
const BrandProtectedRoute = lazy(() => import('./pages/brand/BrandProtectedRoute'));
const BrandSessionGate = lazy(() => import('./pages/brand/BrandSessionGate'));
const BusinessProfile = lazy(() => import('./pages/business/BusinessProfile'));
const BusinessVouchers = lazy(() => import('./pages/business/BusinessVouchers'));
const BusinessSettlement = lazy(() => import('./pages/business/BusinessSettlement'));
const BusinessOnboarding = lazy(() => import('./pages/business/BusinessOnboarding'));
const MerchantPublicProfile = lazy(() => import('./pages/public/MerchantPublicProfile'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const ResetPasswordToken = lazy(() => import('./pages/auth/ResetPasswordToken'));
const Unsubscribe = lazy(() => import('./pages/user/Unsubscribe'));
const NotFound = lazy(() => import('./pages/public/NotFound'));

import { AnimationProvider } from './components/animations/AnimationContext';
import PageTransition from './components/animations/PageTransition';

function LegacyAdditionalProfileRedirect() {
  const { user, loading } = useAuth();
  if (loading || !user) return null;
  return <Navigate to={user.secCompletedAt ? '/sec-profile/edit' : '/sec-profile'} replace />;
}

function AppChrome({ children }) {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isHome = pathname === '/';
  const isProfile = pathname === '/profile';
  const isShop = pathname === '/shop';
  const isGoldRewards = pathname === '/gold-rewards';
  const isSurveys = pathname === '/standalone-surveys';
  const isSurveyTake =
    pathname.startsWith('/standalone-survey/')
    || pathname.startsWith('/test-survey/');
  const isSurveyComplete = pathname === '/survey-complete';
  const isTestSurveyThanks = pathname === '/test-survey/thanks';
  const isBusiness = pathname.startsWith('/business');
  const isLeadPage = pathname === '/for-business';
  const isBrand = pathname.startsWith('/brand');
  const isAdminBrands = pathname === '/admin/brands'
    || pathname.startsWith('/admin/brands/')
    || pathname.startsWith('/admin/insights');
  const isProfileCompletion =
    pathname === '/complete-basic-info' ||
    pathname === '/complete-profile' ||
    pathname.startsWith('/onboarding/') ||
    pathname === '/goal' ||
    pathname === '/additional-profile' ||
    pathname === '/refresh-profile' ||
    pathname === '/refresh-additional-profile' ||
    pathname === '/sec-profile' ||
    pathname === '/sec-profile/refresh' ||
    pathname === '/sec-profile/edit';
  const isOnboarding =
    isProfileCompletion ||
    pathname === '/login' ||
    pathname === '/signup' ||
    pathname === '/email-verification';
  const hideNav =
    isProfileCompletion ||
    isProfileOnboardingLocked(user) ||
    isSurveyTake ||
    isTestSurveyThanks;
  const overlayNav =
    isHome ||
    isProfile ||
    isShop ||
    isGoldRewards ||
    isSurveys ||
    isSurveyComplete ||
    isOnboarding;
  const navVariant = overlayNav ? 'overlay' : 'page';

  return (
    <>
      {!isBusiness && !isBrand && !isLeadPage && <LimitedSessionBanner />}
      {!isBusiness && !isBrand && !isLeadPage && !hideNav && <HomeNav variant={navVariant} sidebarOffset={isAdminBrands} />}
      <BusinessAccessGuard />
      <div className={`min-w-0 max-w-full ${overlayNav || isSurveyTake ? 'overflow-x-clip' : 'overflow-x-hidden'}`}>
        {children}
        {pathname === '/faqs' ? <HomeFooter /> : null}
        {pathname !== '/' && pathname !== '/faqs' && !isBusiness && !isBrand && !isLeadPage && (!hideNav || pathname.startsWith('/sec-profile')) ? (
          <div className="h-[calc(5.25rem+env(safe-area-inset-bottom))] md:hidden" aria-hidden="true" />
        ) : null}
      </div>
    </>
  );
}

function RouteChangeHandler() {
  const location = useLocation();
  const { user } = useAuth();
  const isFirstLoad = useRef(true);
  const isMerchantPage = location.pathname.startsWith('/shop/merchant/');
  usePageMeta({
    ...getRouteMeta(location.pathname, location.search),
    skip: isMerchantPage,
  });

  useEffect(() => {
    installClarity();
    if (user?._id) identifyClarity(user._id);
  }, [user?._id]);

  useEffect(() => {
    rememberAcquisition(location.search);
    rememberMailClick(location.search);
    rememberLandingVisit(location.pathname);
    toast.dismiss();
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
      return;
    }
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'PageView');
    }
  }, [location.pathname, location.search]);
  return null;
}

function App() {
  return (
    <>
    {createPortal(
      <Toaster
        position="top-center"
        reverseOrder={false}
        toastOptions={{
          duration: 4000,
          loading: {
            duration: Infinity,
          },
        }}
      />,
      document.body
    )}
    <AnimationProvider>
      <Router
        future={{
          v7_startTransition: true,
          v7_relativeSplatPath: true,
        }}
      >
        <RouteChangeHandler />
        <ScrollToTop />
        <OneSignalBridge />
        <PushPrompt />
        <PwaPrompt />
        <AppChrome>
        <OnboardingGate />
      <GoalPrompt />
        <RouteErrorBoundary>
        <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route element={<PageTransition />}>
            {/* ==================== PUBLIC ROUTES ==================== */}
            <Route path="/signup" element={<Signup />} />
           <Route path="/login" element={<Login />} />
            <Route path="/login/success" element={<LoginSuccess />} />
            <Route path="/mobile-oauth" element={<MobileOAuthBridge />} />
            <Route path="/s/:code" element={<SurveyTap />} />
            <Route path="/ds/:code" element={<DirectSurveyEntry />} />
            <Route path="/test-survey/thanks" element={<TestSurveyThanks />} />
            <Route path="/test-survey/:code" element={<TestSurvey />} />
            <Route path="/mf/thanks" element={<MerchantFeedbackThanks />} />
            <Route path="/mf/too-soon" element={<MerchantFeedbackTooSoon />} />
            <Route
              path="/mf/claim"
              element={
                <ProtectedRoute>
                  <MerchantFeedbackClaim />
                </ProtectedRoute>
              }
            />
            <Route path="/mf/:token" element={<MerchantFeedbackSurvey />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/reset-password/:token" element={<ResetPasswordToken />} />
            <Route path="/unsubscribe" element={<Unsubscribe />} />
            <Route path="/" element={<Homepage />} />
            <Route path="/faqs" element={<FAQs />} />
            <Route path="/for-business" element={<ForBusiness />} />
           <Route path="/email-verification" element={<EmailVerificationPending />} />
            <Route path="/verify-email/:token" element={<VerifyEmail />} />
            <Route
              path="/edit-profile"
              element={
                <ProtectedRoute>
                  <EditProfile />
                </ProtectedRoute>
              }
            />
            <Route path="/terms" element={<Terms />} />
            <Route path="/privacy-policy" element={<PrivacyPolicy />} />
            <Route path="/delete-account" element={<DeleteAccount />} />

            {/* ==================== BASIC INFO COMPLETION (Tier 1) ==================== */}
            <Route
              path="/complete-basic-info"
              element={
                <ProtectedRoute>
                  <CompleteBasicInfo />
                </ProtectedRoute>
              }
            />
            <Route
              path="/onboarding/birthday"
              element={
                <ProtectedRoute>
                  <OnboardingBirthday />
                </ProtectedRoute>
              }
            />
            <Route
              path="/onboarding/categories"
              element={
                <ProtectedRoute>
                  <OnboardingCategories />
                </ProtectedRoute>
              }
            />
            <Route
              path="/onboarding/goal"
              element={
                <ProtectedRoute>
                  <OnboardingGoal />
                </ProtectedRoute>
              }
            />

            {/* ==================== DEMOGRAPHICS COMPLETION (Tier 2) ==================== */}
            <Route
              path="/complete-profile"
              element={
                <ProtectedRoute>
                  <ProfileCompletionGuard>
                    <CompleteProfile />
                  </ProfileCompletionGuard>
                </ProtectedRoute>
              }
            />

            <Route
              path="/refresh-profile"
              element={
                <ProtectedRoute>
                  <CompleteProfile mode="refresh" />
                </ProtectedRoute>
              }
            />

            <Route
              path="/refresh-additional-profile"
              element={
                <ProtectedRoute>
                  <LegacyAdditionalProfileRedirect />
                </ProtectedRoute>
              }
            />

            <Route
              path="/sec-profile"
              element={
                <ProtectedRoute>
                  <SecProfile mode="first" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sec-profile/refresh"
              element={
                <ProtectedRoute>
                  <SecProfile mode="refresh" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/sec-profile/edit"
              element={
                <ProtectedRoute>
                  <SecProfile mode="edit" />
                </ProtectedRoute>
              }
            />
            <Route
              path="/edit-profiles"
              element={
                <ProtectedRoute>
                  <EditProfiles />
                </ProtectedRoute>
              }
            />

            {/* ==================== PROTECTED ROUTES ==================== */}
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <Profile />
                </ProtectedRoute>
              }
            />

            <Route path="/shop" element={<Shop />} />
            <Route path="/gold-rewards" element={<GoldRewards />} />
            <Route
              path="/goal"
              element={
                <ProtectedRoute>
                  <GoalPicker />
                </ProtectedRoute>
              }
            />
            <Route path="/shop/merchant/:id" element={<MerchantPublicProfile />} />

            <Route
              path="/vouchers"
              element={
                <ProtectedRoute>
                  <Vouchers />
                </ProtectedRoute>
              }
            />

            <Route
              path="/vouchers/:id"
              element={
                <ProtectedRoute>
                  <VoucherDetail />
                </ProtectedRoute>
              }
            />

            <Route
              path="/standalone-surveys"
              element={
                <ProtectedRoute requireProfileComplete={true}>
                  <StandaloneSurveys />
                </ProtectedRoute>
              }
            />

            <Route
              path="/standalone-survey/:surveyId/completed"
              element={
                <ProtectedRoute requireProfileComplete={true}>
                  <SurveyAlreadyCompleted />
                </ProtectedRoute>
              }
            />

            <Route
              path="/standalone-survey/:surveyId"
              element={
                <ProtectedRoute requireProfileComplete={true}>
                  <StandaloneSurvey />
                </ProtectedRoute>
              }
            />

            <Route
              path="/survey-complete"
              element={
                <ProtectedRoute requireProfileComplete={true}>
                  <SurveyComplete />
                </ProtectedRoute>
              }
            />

            <Route
              path="/survey-history"
              element={
                <ProtectedRoute requireProfileComplete={true}>
                  <SurveyHistory />
                </ProtectedRoute>
              }
            />

            {/* ==================== ADMIN ROUTES ==================== */}
            <Route
              path="/admin"
              element={
                <AdminRoute>
                  <AdminDashboard />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/15-day-survey"
              element={
                <AdminRoute permission="surveys">
                  <FifteenDaySurveyAdmin />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/create-sep-survey"
              element={
                <AdminRoute permission="surveys">
                  <CreateSepSurvey />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/merchant-feedback/:surveyId/responses"
              element={
                <AdminRoute permission="surveys">
                  <MerchantFeedbackResponses />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/edit-sep-survey/:surveyId"
              element={
                <AdminRoute permission="surveys">
                  <CreateSepSurvey />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/businesses"
              element={
                <AdminRoute permission="businesses">
                  <AdminBusinessManagement />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/faqs"
              element={
                <AdminRoute permission="faqs">
                  <AdminFaqManagement />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/leads"
              element={
                <AdminRoute permission="leads">
                  <AdminLeads />
                </AdminRoute>
              }
            />

            <Route
              path="/admin/gold-payouts"
              element={
                <AdminRoute permission="credits_view">
                  <AdminGoldPayouts />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/health"
              element={
                <AdminRoute permission="analytics">
                  <AdminHealth />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/brands"
              element={
                <AdminRoute permission="analytics">
                  <AdminBrandTracker />
                </AdminRoute>
              }
            />
            <Route
              path="/admin/insights"
              element={
                <AdminRoute permission="analytics">
                  <InsightsAdminLayout />
                </AdminRoute>
              }
            >
              <Route index element={<InsightsOverview />} />
              <Route path="companies" element={<InsightsCompanies />} />
              <Route path="brands" element={<InsightsBrands />} />
              <Route path="users" element={<InsightsUsers />} />
              <Route path="weeks" element={<InsightsWeeks />} />
              <Route path="reads" element={<InsightsReads />} />
              <Route path="usage" element={<InsightsUsage />} />
            </Route>

            {/* ==================== BRAND CLIENT ROUTES ==================== */}

            <Route path="/brand/login" element={<BrandLogin />} />
            <Route path="/brand/signup" element={<BrandSignup />} />
            <Route path="/brand/forgot-password" element={<BrandForgotPassword />} />
            <Route path="/brand/reset-password/expired" element={<BrandResetExpired />} />
            <Route path="/brand/reset-password/:resetToken" element={<BrandResetPassword />} />
            <Route path="/brand/activate/invalid" element={<BrandActivateInvalid />} />
            <Route path="/brand/activate" element={<BrandActivate />} />
            <Route element={<BrandSessionGate />}>
              <Route
                path="/brand/account"
                element={
                  <BrandProtectedRoute>
                    <BrandAccount />
                  </BrandProtectedRoute>
                }
              />
              <Route
                path="/brand/dashboard"
                element={
                  <BrandProtectedRoute>
                    <BrandDashboard />
                  </BrandProtectedRoute>
                }
              />
              <Route
                path="/brand/insights"
                element={
                  <BrandProtectedRoute staffOnly>
                    <BrandInsightsLayout />
                  </BrandProtectedRoute>
                }
              >
                <Route index element={<InsightsOverview />} />
                <Route path="companies" element={<InsightsCompanies />} />
                <Route path="brands" element={<InsightsBrands />} />
                <Route path="users" element={<InsightsUsers />} />
                <Route path="weeks" element={<InsightsWeeks />} />
                <Route path="reads" element={<InsightsReads />} />
                <Route path="usage" element={<InsightsUsage />} />
              </Route>
            </Route>

            {/* ==================== BUSINESS ROUTES ==================== */}

            <Route path="/business/onboarding" element={<BusinessOnboarding />} />

            <Route
              path="/business/scan"
              element={
                <BusinessProtectedRoute>
                  <MerchantLayout>
                    <BusinessScan />
                  </MerchantLayout>
                </BusinessProtectedRoute>
              }
            />

            <Route
              path="/business/dashboard"
              element={
                <BusinessProtectedRoute>
                  <MerchantLayout>
                    <BusinessDashboard />
                  </MerchantLayout>
                </BusinessProtectedRoute>
              }
            />

            <Route
              path="/business/vouchers"
              element={
                <BusinessProtectedRoute>
                  <MerchantLayout>
                    <BusinessVouchers />
                  </MerchantLayout>
                </BusinessProtectedRoute>
              }
            />

            <Route
              path="/business/settlement"
              element={
                <BusinessProtectedRoute>
                  <MerchantLayout>
                    <BusinessSettlement />
                  </MerchantLayout>
                </BusinessProtectedRoute>
              }
            />

            <Route
              path="/business/profile"
              element={
                <BusinessProtectedRoute>
                  <MerchantLayout>
                    <BusinessProfile />
                  </MerchantLayout>
                </BusinessProtectedRoute>
              }
            />

            <Route path="/business/vouchers/new" element={<Navigate to="/business/vouchers" replace />} />
            <Route path="/business/vouchers/:id/edit" element={<Navigate to="/business/vouchers" replace />} />

            <Route path="/business/login" element={<Navigate to="/login" replace />} />

            <Route path="*" element={<NotFound />} />
          </Route>
          
          <Route
            path="/additional-profile"
            element={
              <ProtectedRoute>
                <LegacyAdditionalProfileRedirect />
              </ProtectedRoute>
            }
          />
        </Routes>
        </Suspense>
        </RouteErrorBoundary>

        </AppChrome>
        <BottomNavigation />
      </Router>
    </AnimationProvider>
    </>
  );
}

export default App;