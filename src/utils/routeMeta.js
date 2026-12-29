const DEFAULT_DESCRIPTION =
  'Earn Ruchi Credits by sharing feedback through surveys, then redeem them at partner cafes, gyms, and shops in Nepal.';

const PUBLIC_PAGES = [
  {
    test: (path) => path === '/',
    title: 'eRuchi | Where simple responses can earn real rewards.',
    titleExact: true,
    description: DEFAULT_DESCRIPTION,
    index: true,
  },
  {
    test: (path) => path === '/shop',
    title: 'Rewards Shop',
    description: 'Redeem eRuchi credits for vouchers at partner businesses across Nepal.',
    index: true,
  },
  {
    test: (path) => path === '/gold-rewards',
    title: 'Gold Rewards',
    description: 'Trade Ruchi Gold for cash, mobile top-ups and Ruchi Credits on eRuchi.',
    index: true,
  },
  {
    test: (path) => path.startsWith('/shop/merchant/'),
    title: 'Partner store',
    description: 'View this eRuchi partner store and redeem credit rewards.',
    index: true,
  },
  {
    test: (path) => path === '/for-business',
    title: 'Ruchi Insights',
    titleExact: true,
    description: 'Leave your details and the Ruchi Insights team will reach out.',
    index: false,
  },
  {
    test: (path) => path === '/faqs',
    title: 'FAQs',
    description: 'Answers to common questions about eRuchi surveys, credits, and rewards.',
    index: true,
  },
  {
    test: (path) => path === '/terms',
    title: 'Terms of Use',
    description: 'eRuchi terms of use.',
    index: true,
  },
  {
    test: (path) => path === '/privacy-policy',
    title: 'Privacy Policy',
    description: 'How eRuchi collects and uses your information.',
    index: true,
  },
];

const PRIVATE_TITLES = [
  { test: (path) => path === '/login', title: 'Log in' },
  { test: (path) => path === '/signup', title: 'Sign up' },
  { test: (path) => path === '/email-verification', title: 'Verify your email' },
  { test: (path) => path.startsWith('/verify-email/'), title: 'Verify your email' },
  { test: (path) => path.startsWith('/reset-password'), title: 'Reset password' },
  { test: (path) => path === '/profile', title: 'Profile' },
  { test: (path) => path === '/vouchers', title: 'My vouchers' },
  { test: (path) => path.startsWith('/vouchers/'), title: 'Voucher' },
  { test: (path) => path === '/standalone-surveys', title: 'Surveys' },
  { test: (path) => path.startsWith('/ds/'), title: 'Survey link' },
  { test: (path) => /\/standalone-survey\/[^/]+\/completed$/.test(path), title: 'Survey already completed' },
  { test: (path) => path.startsWith('/standalone-survey/'), title: 'Survey' },
  { test: (path) => path === '/test-survey/thanks', title: 'Test survey saved' },
  { test: (path) => path.startsWith('/test-survey/'), title: 'Test survey' },
  { test: (path) => path === '/mf/thanks', title: 'Thanks for your feedback' },
  { test: (path) => path === '/mf/too-soon', title: 'Feedback already sent' },
  { test: (path) => path === '/mf/claim', title: 'Claim your credits' },
  { test: (path) => path.startsWith('/mf/'), title: 'Merchant feedback' },
  { test: (path) => path === '/survey-complete', title: 'Survey complete' },
  { test: (path) => path === '/survey-history', title: 'Activity' },
  { test: (path) => path === '/admin/health', title: 'Platform health' },
  { test: (path) => path === '/admin/brands', title: 'Brand tracker' },
  { test: (path) => path.startsWith('/admin'), title: 'Admin' },
  { test: (path) => path.startsWith('/business'), title: 'Business' },
  { test: (path) => path === '/brand/login', title: 'Brand sign in' },
  { test: (path) => path === '/brand/signup', title: 'Brand sign up' },
  { test: (path) => path === '/brand/forgot-password', title: 'Brand password reset' },
  { test: (path) => path.startsWith('/brand/reset-password/'), title: 'Brand new password' },
  { test: (path) => path === '/brand/account', title: 'Brand account' },
  { test: (path) => path.startsWith('/brand'), title: 'Brand dashboard' },
  { test: (path) => path.startsWith('/complete-'), title: 'Complete profile' },
  { test: (path) => path === '/onboarding/birthday', title: 'Date of birth' },
  { test: (path) => path === '/onboarding/categories', title: 'Merchant categories' },
  { test: (path) => path === '/onboarding/goal', title: 'First goal' },
  { test: (path) => path === '/goal', title: 'Pick your goal' },
  { test: (path) => path === '/additional-profile' || path === '/refresh-additional-profile', title: 'About your household' },
  { test: (path) => path === '/refresh-profile', title: 'Update profile' },
  { test: (path) => path.startsWith('/sec-profile'), title: 'About your household' },
  { test: (path) => path === '/edit-profiles', title: 'Edit profiles' },
  { test: (path) => path === '/edit-profile', title: 'Edit profile' },
];

function canonicalSearch(pathname, params) {
  if (pathname !== '/shop') return pathname;
  const page = params.get('page');
  if (page && page !== '1') return `/shop?page=${page}`;
  return '/shop';
}

export function getRouteMeta(pathname, searchParams) {
  const params = searchParams instanceof URLSearchParams
    ? searchParams
    : new URLSearchParams(searchParams || '');

  if (pathname === '/shop' && params.get('q')) {
    const page = params.get('page');
    return {
      title: page && page !== '1' ? `Search results · Page ${page}` : 'Search results',
      description: 'Search rewards on the eRuchi shop.',
      index: false,
      canonicalPath: canonicalSearch(pathname, params),
    };
  }

  const publicPage = PUBLIC_PAGES.find((entry) => entry.test(pathname));
  if (publicPage) {
    const page = pathname === '/shop' ? params.get('page') : null;
    return {
      title: page && page !== '1' ? `${publicPage.title} · Page ${page}` : publicPage.title,
      titleExact: Boolean(publicPage.titleExact) && !(page && page !== '1'),
      description: publicPage.description,
      index: publicPage.index,
      canonicalPath: canonicalSearch(pathname, params),
    };
  }

  const privatePage = PRIVATE_TITLES.find((entry) => entry.test(pathname));
  return {
    title: privatePage?.title || 'Page not found',
    description: DEFAULT_DESCRIPTION,
    index: false,
    canonicalPath: pathname,
  };
}

export { DEFAULT_DESCRIPTION };
