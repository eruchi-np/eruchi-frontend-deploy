import axios from 'axios';
import toast from 'react-hot-toast';
import { API_BASE_URL } from '../utils/apiBase';
import { attachCsrf } from '../utils/csrf';
import { rememberReturnPath } from '../utils/auth';
import { stashAgeGateReminderToken } from '../utils/ageGate';

export { API_BASE_URL };

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

attachCsrf(api);

api.interceptors.request.use((config) => config);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const skipToast = error.config?.skipErrorToast;

    if (error.response?.data?.code === 'AGE_RESTRICTED') {
      stashAgeGateReminderToken(error.response?.data?.data?.reminderToken);
      localStorage.removeItem('access_token');
      localStorage.removeItem('email');
      localStorage.removeItem('username');
      localStorage.removeItem('user_id');
      localStorage.removeItem('auth_method');
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
      return Promise.reject(error);
    }

    if (
      error.response?.data?.code === 'MERCHANT_ONBOARDING' &&
      !error.config?.skipAuthRedirect &&
      window.location.pathname !== '/business/onboarding'
    ) {
      window.location.href = '/business/onboarding';
      return Promise.reject(error);
    }

    if (status === 401 && !error.config?.skipAuthRedirect) {
      const url = error.config?.url || '';
      const isBrandRequest = url.includes('/brand/');
      const isBusinessRequest = url.includes('/business');
      // Brand 401 only redirects brand clients. Do not clear staff/user tokens.
      if (isBrandRequest) {
        if (window.location.pathname.startsWith('/brand')) {
          window.location.href = '/brand/login';
        }
      } else if (isBusinessRequest) {
        localStorage.removeItem('is_business');
        localStorage.removeItem('business_name');
        rememberReturnPath(
          `${window.location.pathname}${window.location.search}${window.location.hash}`
        );
        window.location.href = '/login';
      } else {
        localStorage.removeItem('access_token');
        localStorage.removeItem('email');
        localStorage.removeItem('username');
        localStorage.removeItem('user_id');
        localStorage.removeItem('auth_method');
        rememberReturnPath(
          `${window.location.pathname}${window.location.search}${window.location.hash}`
        );
        window.location.href = '/login';
      }
    } else if (!skipToast) {
      if (!error.response) {
        toast.error('Network error. Check your connection.');
      } else if (status >= 500) {
        toast.error(error.response?.data?.message || 'Server error. Please try again.');
      }
    }

    return Promise.reject(error);
  }
);

function getRequest(url, options = {}) {
  const { skipErrorToast, skipAuthRedirect, ...params } = options;
  return api.get(url, { params, skipErrorToast, skipAuthRedirect });
}

const inFlight = new Map();

/** Callers that ask at the same moment share one request; nothing is kept once it settles. */
function sharedGetRequest(url, options = {}) {
  const key = `${url}|${JSON.stringify(options)}`;
  if (!inFlight.has(key)) {
    inFlight.set(key, getRequest(url, options).finally(() => inFlight.delete(key)));
  }
  return inFlight.get(key);
}

export const healthAPI = {
  track: (data, config = {}) => api.post('/signals/event', data, {
    skipErrorToast: true,
    skipAuthRedirect: true,
    ...config,
  }),
  trackVisitor: (data, config = {}) => api.post('/signals/visitor', data, {
    skipErrorToast: true,
    skipAuthRedirect: true,
    ...config,
  }),
  visit: (data, config = {}) => api.post('/signals/visit', data, {
    skipErrorToast: true,
    skipAuthRedirect: true,
    ...config,
  }),
  pushEvent: (data, config = {}) => api.post('/signals/push', data, {
    skipErrorToast: true,
    skipAuthRedirect: true,
    ...config,
  }),
};

export const authAPI = {
  login: (data, config = {}) => api.post('/auth/login', data, config),
  register: (data, config = {}) => api.post('/auth/register', data, config),
  logout: (config = {}) => api.post('/auth/logout', {}, { skipErrorToast: true, ...config }),
  forgotPassword: (data, config = {}) => api.post('/auth/forgot-password', data, config),
  resetPassword: (token, data, config = {}) => api.put(`/auth/reset-password/${token}`, data, config),
};

export const userAPI = {
  getProfile: (config = {}) => api.get('/users/me', config),
  deleteAccount: (config = {}) => api.delete('/users/me/delete', config),
  updateBasicProfile: (data, config = {}) => api.put('/users/me/basic-profile', data, config),
  saveOnboardingBirthday: (dateOfBirth, config = {}) =>
    api.post('/users/me/onboarding/birthday', { dateOfBirth }, config),
  saveOnboardingCategories: (categories, config = {}) =>
    api.put('/users/me/onboarding/categories', { categories }, config),
  getOnboardingCategories: (config = {}) => api.get('/users/me/onboarding/categories', config),
  getOnboardingVouchers: (config = {}) => api.get('/users/me/onboarding/vouchers', config),
  pickOnboardingGoal: (offerId, config = {}) =>
    api.post('/users/me/onboarding/goal', { offerId }, config),
  updateDemographics: (data, config = {}) => api.put('/users/me/demographics', data, config),
  updateAdditionalProfile: (data, config = {}) => api.put('/users/me/additional-profile', data, config),
  purchaseStreakGuard: (days, config = {}) => api.post('/users/me/streak-guard', { days }, config),
  getActivity: (options = {}) => getRequest('/users/me/activity', options),
  getNotifications: (options = {}) => getRequest('/users/me/notifications', options),
  setPushOptIn: (optedIn, config = {}) =>
    api.put('/users/me/push-opt-in', { optedIn: Boolean(optedIn) }, config),
  listPushSubscriptions: (config = {}) =>
    api.get('/users/me/push-subscription', config),
  savePushSubscription: (data, config = {}) =>
    api.post('/users/me/push-subscription', data, config),
  deletePushSubscription: (endpoint, config = {}) =>
    api.delete('/users/me/push-subscription', { data: { endpoint }, ...config }),
};

/** PC2 SEC household survey + shared profile-survey list. */
export const secAPI = {
  getQuestionnaire: (config = {}) => api.get('/v1/sec/questionnaire', { params: { locale: 'en' }, ...config }),
  getProfileSurveys: (config = {}) => api.get('/v1/me/profile-surveys', config),
  getCurrent: (config = {}) => api.get('/v1/me/sec/current', config),
  submit: (data, config = {}) => api.post('/v1/me/sec/submissions', data, config),
};

export const adminAPI = {
  getUsers: (options = {}) => getRequest('/admin/users', options),
  exportUserEmailsCsv: (options = {}) => {
    const { skipErrorToast, skipAuthRedirect, ...params } = options;
    return api.get('/admin/users/emails/csv', {
      params,
      responseType: 'blob',
      skipErrorToast,
      skipAuthRedirect,
    });
  },
  getUser: (userId, options = {}) => getRequest(`/admin/users/${userId}`, options),
  getUserCredits: (userId, options = {}) => getRequest(`/admin/users/${userId}/credits`, options),
  adjustUserCredits: (userId, data, config = {}) => api.post(`/admin/users/${userId}/credits`, data, config),
  adjustUserGold: (userId, data, config = {}) => api.post(`/admin/users/${userId}/gold`, data, config),
  getGoldPayouts: (options = {}) => getRequest('/admin/gold-payouts', options),
  unlinkKhaltiDestination: (destinationKey, config = {}) =>
    api.delete(`/admin/khalti-destination-links/${encodeURIComponent(destinationKey)}`, config),
  giftUserVoucher: (userId, data, config = {}) => api.post(`/admin/users/${userId}/gift-voucher`, data, config),
  restoreUserStreak: (userId, data, config = {}) =>
    api.post(`/admin/users/${userId}/restore-streak`, data, config),
  getStats: (options = {}) => getRequest('/admin/stats', options),
  updateUserStatus: (userId, data, config = {}) => api.put(`/admin/users/${userId}/status`, data, config),
  getBusinesses: (options = {}) => getRequest('/admin/businesses', options),
  getBusinessDashboard: (id, options = {}) => getRequest(`/admin/businesses/${id}/dashboard`, options),
  createBusiness: (data, config = {}) => api.post('/admin/businesses', data, config),
  updateBusiness: (id, data, config = {}) => api.put(`/admin/businesses/${id}`, data, config),
  verifyBusiness: (id, data, config = {}) => api.put(`/admin/businesses/${id}/verify`, data, config),
  setRepeatVisits: (id, showRepeatVisits, config = {}) =>
    api.put(`/admin/businesses/${id}/repeat-visits`, { showRepeatVisits }, config),
  deleteBusiness: (id, config = {}) => api.delete(`/admin/businesses/${id}`, config),
  changeBusinessPassword: (id, data, config = {}) => api.put(`/admin/businesses/${id}/password`, data, config),
  uploadBusinessPoster: (id, formData, config = {}) =>
    api.post(`/admin/businesses/${id}/posters`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...config,
    }),
  deleteBusinessPoster: (id, index, config = {}) => api.delete(`/admin/businesses/${id}/posters/${index}`, config),
  refreshBusinessGoogleRating: (id, config = {}) => api.post(`/admin/businesses/${id}/google-rating/refresh`, {}, config),
  getBusinessSettlementSummary: (id, config = {}) =>
    api.get(`/admin/businesses/${id}/settlements/summary`, config),
  createBusinessSettlement: (id, formData, config = {}) =>
    api.post(`/admin/businesses/${id}/settlements`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...config,
    }),
  resolveBusinessSettlementIssue: (id, settlementId, data, config = {}) =>
    api.post(`/admin/businesses/${id}/settlements/${settlementId}/resolve`, data, config),
  getVoucherOffers: (options = {}) => getRequest('/admin/voucher-offers', options),
  getVoucherRecommendations: (options = {}) => getRequest('/admin/voucher-recommendations', options),
  createVoucherRecommendation: (data, config = {}) => api.post('/admin/voucher-recommendations', data, config),
  updateVoucherRecommendation: (id, data, config = {}) => api.put(`/admin/voucher-recommendations/${id}`, data, config),
  deleteVoucherRecommendation: (id, config = {}) => api.delete(`/admin/voucher-recommendations/${id}`, config),
  createVoucherOffer: (data, config = {}) => api.post('/admin/voucher-offers', data, config),
  updateVoucherOffer: (id, data, config = {}) => api.put(`/admin/voucher-offers/${id}`, data, config),
  getVouchers: (options = {}) => getRequest('/admin/vouchers', options),
  cancelVoucher: (id, config = {}) => api.post(`/admin/vouchers/${id}/cancel`, {}, config),
  getVoucherStats: (options = {}) => getRequest('/admin/vouchers/stats', options),
  getScanLog: (options = {}) => getRequest('/admin/scan-log', options),
  deleteVoucherOffer: (id, config = {}) => api.delete(`/admin/voucher-offers/${id}`, config),
  getVoucherWithToken: (id, config = {}) => api.get(`/admin/vouchers/${id}`, config),
  uploadBusinessLogo: (id, formData, config = {}) =>
  api.put(`/admin/businesses/${id}/logo`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    ...config,
  }),
  getLeadLinks: (options = {}) => getRequest('/admin/lead-links', options),
  createLeadLink: (data, config = {}) => api.post('/admin/lead-links', data, config),
  updateLeadLink: (id, data, config = {}) => api.put(`/admin/lead-links/${id}`, data, config),
  deleteLeadLink: (id, config = {}) => api.delete(`/admin/lead-links/${id}`, config),
  getLeads: (options = {}) => getRequest('/admin/leads', options),
  getFaqs: (options = {}) => getRequest('/admin/faqs', options),
  createFaq: (data, config = {}) => api.post('/admin/faqs', data, config),
  updateFaq: (id, data, config = {}) => api.put(`/admin/faqs/${id}`, data, config),
  deleteFaq: (id, config = {}) => api.delete(`/admin/faqs/${id}`, config),
  reorderFaq: (id, direction, config = {}) => api.put(`/admin/faqs/${id}/reorder`, { direction }, config),
  getStaff: (options = {}) => getRequest('/admin/staff', options),
  updateStaffRole: (userId, data, config = {}) => api.patch(`/admin/staff/${userId}/role`, data, config),
  promoteStaff: (data, config = {}) => api.post('/admin/staff', data, config),
  getNpsMetrics: (options = {}) => getRequest('/admin/metrics/nps', options),
  getCepMetrics: (options = {}) => getRequest('/admin/metrics/cep', options),
  getHealth: (options = {}) => getRequest('/admin/health', options),
  getBrandMetrics: (category, brand, metrics, config = {}) => api.get('/admin/brand-metrics', {
    ...config,
    params: { category, brand, metrics },
  }),
  getBrandMetricsStatus: (config = {}) => api.get('/admin/brand-metrics/status', config),
  importBrandMetricsCsv: (formData, config = {}) => api.post('/admin/brand-metrics/import', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    ...config,
  }),
  getInsightOverview: (config = {}) => api.get('/admin/insights/overview', config),
  listInsightCompanies: (config = {}) => api.get('/admin/insights/companies', config),
  createInsightCompany: (data, config = {}) => api.post('/admin/insights/companies', data, config),
  updateInsightCompany: (id, data, config = {}) => api.put(`/admin/insights/companies/${id}`, data, config),
  deleteInsightCompany: (id, config = {}) => api.delete(`/admin/insights/companies/${id}`, config),
  listInsightBrands: (params = {}, config = {}) => api.get('/admin/insights/brands', { ...config, params }),
  createInsightBrand: (data, config = {}) => api.post('/admin/insights/brands', data, config),
  updateInsightBrand: (id, data, config = {}) => api.put(`/admin/insights/brands/${id}`, data, config),
  deleteInsightBrand: (id, config = {}) => api.delete(`/admin/insights/brands/${id}`, config),
  seedInsightBrands: (config = {}) => api.post('/admin/insights/brands/seed', {}, config),
  listInsightUsers: (config = {}) => api.get('/admin/insights/users', config),
  createInsightUser: (data, config = {}) => api.post('/admin/insights/users', data, config),
  updateInsightUser: (id, data, config = {}) => api.put(`/admin/insights/users/${id}`, data, config),
  listInsightInvites: (params = {}, config = {}) => api.get('/admin/insights/invites', { ...config, params }),
  createActivateInvite: (data, config = {}) => api.post('/admin/insights/invites/activate', data, config),
  createResetInvite: (data, config = {}) => api.post('/admin/insights/invites/reset', data, config),
  revokeInsightInvite: (id, config = {}) => api.post(`/admin/insights/invites/${id}/revoke`, {}, config),
  listInsightWeeks: (params = {}, config = {}) => api.get('/admin/insights/weeks', { ...config, params }),
  upsertInsightWeek: (data, config = {}) => api.put('/admin/insights/weeks', data, config),
  insightReadMeta: (config = {}) => api.get('/admin/insights/reads/meta', config),
  listInsightReads: (params = {}, config = {}) => api.get('/admin/insights/reads', { ...config, params }),
  createInsightRead: (data, config = {}) => api.post('/admin/insights/reads', data, config),
  updateInsightRead: (id, data, config = {}) => api.put(`/admin/insights/reads/${id}`, data, config),
  deleteInsightRead: (id, config = {}) => api.delete(`/admin/insights/reads/${id}`, config),
  copyInsightReadsFromLast: (data, config = {}) => api.post('/admin/insights/reads/copy-from-last', data, config),
  getInsightUsage: (params = {}, config = {}) => api.get('/admin/insights/usage', { ...config, params }),
  exportInsightUsageCsv: (params = {}, config = {}) => api.get('/admin/insights/usage/csv', {
    responseType: 'blob',
    ...config,
    params,
  }),
};

export const faqAPI = {
  getAll: (config = {}) => api.get('/faqs', config),
};

export const clusterAPI = {
  list: (options = {}) => getRequest('/clusters', options),
  create: (data, config = {}) => api.post('/clusters', data, config),
  get: (id, options = {}) => getRequest(`/clusters/${id}`, options),
  update: (id, data, config = {}) => api.patch(`/clusters/${id}`, data, config),
  remove: (id, config = {}) => api.delete(`/clusters/${id}`, config),
  listMembers: (id, options = {}) => getRequest(`/clusters/${id}/members`, options),
  addMembers: (id, userIds, config = {}) => api.post(`/clusters/${id}/members`, { userIds }, config),
  removeMembers: (id, userIds, config = {}) =>
    api.delete(`/clusters/${id}/members`, { data: { userIds }, ...config }),
  importMembersCsv: (id, file, config = {}) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post(`/clusters/${id}/members/csv`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...config,
    });
  },
  listSends: (id, options = {}) => getRequest(`/clusters/${id}/sends`, options),
  createSend: (id, surveyId, scheduledFor, config = {}) =>
    api.post(
      `/clusters/${id}/sends`,
      {
        surveyId,
        ...(scheduledFor ? { scheduledFor } : {})
      },
      config
    ),
  getSend: (sendId, options = {}) => getRequest(`/clusters/sends/${sendId}`, options),
  listSendResponses: (sendId, options = {}) => getRequest(`/clusters/sends/${sendId}/responses`, options),
  exportSendResponsesCsv: (sendId, config = {}) =>
    api.get(`/clusters/sends/${sendId}/responses/csv`, { responseType: 'blob', ...config }),
};

export const sepSurveyAPI = {
  getAvailable: (options = {}) => getRequest('/sepsurveys', options),
  getNextAvailable: (options = {}) => getRequest('/sepsurveys/next-available', options),
  remindWhenAvailable: (config = {}) => api.post('/sepsurveys/remind-when-available', {}, config),
  getById: (surveyId, config = {}) => api.get(`/sepsurveys/${surveyId}`, config),
  submit: (surveyId, responses, timingData, sessionId, config = {}, directCode = '') => api.post(`/sepsurveys/${surveyId}/submit`, {
    responses,
    timingData,
    ...(sessionId ? { sessionId } : {}),
    ...(directCode ? { directCode } : {}),
  }, config),
  resolveDirectLink: (code, config = {}) =>
    api.get(`/sepsurveys/direct/${encodeURIComponent(code)}`, config),
  listDirectLinks: (surveyId, config = {}) =>
    api.get(`/sepsurveys/${surveyId}/direct-links`, config),
  createDirectLink: (surveyId, data = {}, config = {}) =>
    api.post(`/sepsurveys/${surveyId}/direct-links`, data, config),
  setDirectLinkActive: (linkId, active, config = {}) =>
    api.put(`/sepsurveys/direct-links/${linkId}`, { active: Boolean(active) }, config),
  skip: (surveyId, config = {}) => api.post(`/sepsurveys/${surveyId}/skip`, {}, config),
  getHistory: (options = {}) => getRequest('/sepsurveys/history', options),
  create: (data, config = {}) => api.post('/sepsurveys', data, config),
  update: (surveyId, data, config = {}) => api.put(`/sepsurveys/${surveyId}`, data, config),
  updateStatus: (surveyId, status, config = {}) => api.put(`/sepsurveys/${surveyId}/status`, { status }, config),
  setPinnedToTop: (surveyId, pinned, config = {}) =>
    api.put(`/sepsurveys/${surveyId}/pin`, { pinned: Boolean(pinned) }, config),
  generateMerchantFeedbackLink: (surveyId, data = {}, config = {}) =>
    api.post(`/sepsurveys/${surveyId}/merchant-feedback-link`, data, config),
  listMerchantOptions: (config = {}) => api.get('/sepsurveys/merchant-options', config),
  listMerchantFeedbackResponses: (surveyId, params = {}, config = {}) =>
    api.get(`/sepsurveys/${surveyId}/merchant-feedback-responses`, { ...config, params }),
  createTestLink: (surveyId, data = {}, config = {}) =>
    api.post(`/sepsurveys/${surveyId}/test-links`, data, config),
  listTestLinks: (surveyId, config = {}) =>
    api.get(`/sepsurveys/${surveyId}/test-links`, config),
  listTestResponses: (surveyId, config = {}) =>
    api.get(`/sepsurveys/${surveyId}/test-responses`, config),
  exportTestResponsesCsv: (surveyId, config = {}) =>
    api.get(`/sepsurveys/${surveyId}/test-responses/csv`, { responseType: 'blob', ...config }),
  getTestByCode: (code, config = {}) =>
    api.get(`/sepsurveys/test/${encodeURIComponent(code)}`, config),
  submitTestByCode: (code, body = {}, config = {}) =>
    api.post(`/sepsurveys/test/${encodeURIComponent(code)}/submit`, body, config),
  delete: (surveyId, config = {}) => api.delete(`/sepsurveys/${surveyId}`, config),
  exportTimingsCSV: (surveyId, config = {}) => api.get(`/sepsurveys/${surveyId}/timings/csv`, { responseType: 'blob', ...config }),
  getTargetFilterOptions: (config = {}) => api.get('/sepsurveys/target-filter-options', config),
  previewTargetFilters: (filters, config = {}) =>
    api.post('/sepsurveys/target-filter-preview', { filters }, config),
  listDraftCategories: (config = {}) => api.get('/sepsurveys/draft-categories', config),
  createDraftCategory: (name, config = {}) => api.post('/sepsurveys/draft-categories', { name }, config),
  renameDraftCategory: (categoryId, name, config = {}) =>
    api.put(`/sepsurveys/draft-categories/${categoryId}`, { name }, config),
  deleteDraftCategory: (categoryId, config = {}) =>
    api.delete(`/sepsurveys/draft-categories/${categoryId}`, config),
};

export const merchantFeedbackAPI = {
  getByToken: (token, config = {}) => api.get(`/merchant-feedback/${token}`, config),
  submit: (token, responses, timingData, sessionId, config = {}, deviceId = '') => api.post(
    `/merchant-feedback/${token}/submit`,
    {
      responses,
      timingData,
      ...(sessionId ? { sessionId } : {}),
      ...(deviceId ? { deviceId } : {}),
    },
    config
  ),
  claim: (claimToken, config = {}) => api.post('/merchant-feedback/claim', { claimToken }, config),
  qrUrl: (token, { download = false } = {}) =>
    `${API_BASE_URL}/merchant-feedback/${encodeURIComponent(token)}/qr.png${download ? '?download=1' : ''}`,
};

export const fifteenDaySurveyAPI = {
  getBoard: (config = {}) => api.get('/fifteen-day/board', config),
  create: (data, config = {}) => api.post('/fifteen-day', data, config),
  getById: (surveyId, config = {}) => api.get(`/fifteen-day/${surveyId}`, config),
  update: (surveyId, data, config = {}) => api.put(`/fifteen-day/${surveyId}`, data, config),
  archive: (surveyId, config = {}) => api.delete(`/fifteen-day/${surveyId}`, config),
  exportTimings: (surveyId, config = {}) =>
    api.get(`/fifteen-day/${surveyId}/timings/csv`, { responseType: "blob", ...config }),
  updateProgram: (existingUsersSendAt, config = {}) =>
    api.put('/fifteen-day/program', { existingUsersSendAt }, config),
  getMine: (config = {}) => api.get('/fifteen-day/mine', config),
  getToTake: (surveyId, wave, config = {}) =>
    api.get(`/fifteen-day/take/${surveyId}`, {
      ...config,
      params: {
        ...(config.params || {}),
        ...(Number.isInteger(Number(wave)) && Number(wave) >= 1 ? { wave: Number(wave) } : {}),
      },
    }),
  submit: (surveyId, responses, timingData, wave, sessionId, config = {}) =>
    api.post(`/fifteen-day/take/${surveyId}/submit`, {
      responses,
      timingData,
      ...(Number.isInteger(Number(wave)) && Number(wave) >= 1 ? { wave: Number(wave) } : {}),
      ...(sessionId ? { sessionId } : {}),
    }, config),
};

export const voucherAPI = {
  // ALL PATHS PERFECTLY ALIGNED TO BACKEND BASE PATH
  getOffers: (options = {}) => getRequest('/vouchers/voucher-offers', options),
  getGoldOffers: (options = {}) => getRequest('/vouchers/voucher-offers', { all: 1, ...options, currency: 'ruchi_gold' }),
  getRecommended: (options = {}) => getRequest('/vouchers/recommended', options),
  getGoal: (options = {}) => sharedGetRequest('/vouchers/goal', options),
  setGoal: (offerId, config = {}) => api.post('/vouchers/goal', { offerId }, config),
  redeem: (offerId, { receivedVia, ...config } = {}) => api.post('/vouchers/redeem', {
    offerId,
    ...(receivedVia ? { receivedVia } : {}),
  }, config),
  previewGoldDestination: (offerId, destination, config = {}) =>
    api.post('/vouchers/gold/preview-destination', { offerId, destination }, config),
  redeemGoldPayout: (payload, config = {}) =>
    api.post('/vouchers/gold/redeem', payload, config),
  getMyVouchers: (options = {}) => getRequest('/vouchers', options),
  getVoucherById: (id, config = {}) => api.get(`/vouchers/${id}`, config),
};

/** Public homepage Discover feed (stable card DTO). */
export const discoverAPI = {
  getRewards: (options = {}) => getRequest('/discover', { skipErrorToast: true, ...options }),
};

export const businessAPI = {
  login: (credentials, config = {}) => api.post('/business/auth/login', credentials, config),
  logout: (config = {}) => api.post('/business/auth/logout', {}, config),
  scan: (payload, config = {}) => api.post('/business/scan', payload, config),
  getDashboard: (config = {}) => api.get('/business/dashboard', config),
  getVoucherOffers: (config = {}) => api.get('/business/voucher-offers', config),
  previewScan: (voucherId, redemptionToken, config = {}) =>
  api.get('/business/scan/preview', { params: { voucherId, redemptionToken }, ...config }),
  previewScanByCode: (code, config = {}) =>
    api.get('/business/scan/preview-code', { params: { code }, ...config }),
  getProfile: (config = {}) => api.get('/business/profile', config),
  updateProfile: (data, config = {}) => api.put('/business/profile', data, config),
  uploadLogo: (formData, config = {}) =>
    api.put('/business/profile/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      ...config,
    }),
  getPublicProfile: (id, config = {}) => api.get(`/business/public/${id}`, config),
  getSettlementRedemptions: (params = {}, config = {}) =>
    api.get('/business/settlements/redemptions', { params, ...config }),
  getMonthlySettlements: (config = {}) => api.get('/business/settlements/monthly', config),
  acceptSettlement: (id, config = {}) => api.post(`/business/settlements/${id}/accept`, {}, config),
  raiseSettlementIssue: (id, data, config = {}) =>
    api.post(`/business/settlements/${id}/raise-issue`, data, config),
  getOnboarding: (config = {}) => api.get('/business/onboarding', config),
  signAgreement: (data, config = {}) => api.post('/business/onboarding/agreement', data, config),
  downloadAgreementReceipt: (config = {}) =>
    api.get('/business/onboarding/agreement/receipt', { responseType: 'blob', ...config }),
  confirmDetails: (config = {}) => api.post('/business/onboarding/details', { confirmed: true }, config),
};

export const brandAPI = {
  catalog: (options = {}) => getRequest('/brand/catalog', options),
  signup: (data, config = {}) => api.post('/brand/auth/signup', data, config),
  login: (data, config = {}) => api.post('/brand/auth/login', data, config),
  googleLogin: (data, config = {}) => api.post('/brand/auth/google', data, config),
  forgotPassword: (data, config = {}) => api.post('/brand/auth/forgot-password', data, config),
  resetPassword: (resetToken, data, config = {}) => api.put(`/brand/auth/reset-password/${resetToken}`, data, config),
  changePassword: (data, config = {}) => api.post('/brand/auth/change-password', data, config),
  updateProfile: (data, config = {}) => api.patch('/brand/auth/profile', data, config),
  getActivateInvite: (token, config = {}) => api.get(`/brand/auth/invite/${encodeURIComponent(token)}`, config),
  activate: (data, config = {}) => api.post('/brand/auth/activate', data, config),
  logout: (config = {}) => api.post('/brand/auth/logout', {}, config),
  me: (config = {}) => api.get('/brand/auth/me', config),
  metrics: (metrics, config = {}) => api.get('/brand/metrics', {
    ...config,
    params: { metrics },
  }),
  staffMetrics: (category, brand, metrics, config = {}) => api.get('/brand/staff/metrics', {
    ...config,
    params: { category, brand, metrics },
  }),
  staffMetricsStatus: (config = {}) => api.get('/brand/staff/metrics-status', config),
  insightReads: (params = {}, config = {}) => api.get('/brand/insight-reads', {
    ...config,
    params,
  }),
  // Insights CMS via staff session (same shapes as adminAPI insight methods)
  getInsightOverview: (config = {}) => api.get('/brand/staff/insights/overview', config),
  listInsightCompanies: (config = {}) => api.get('/brand/staff/insights/companies', config),
  createInsightCompany: (data, config = {}) => api.post('/brand/staff/insights/companies', data, config),
  updateInsightCompany: (id, data, config = {}) => api.put(`/brand/staff/insights/companies/${id}`, data, config),
  deleteInsightCompany: (id, config = {}) => api.delete(`/brand/staff/insights/companies/${id}`, config),
  listInsightBrands: (params = {}, config = {}) => api.get('/brand/staff/insights/brands', { ...config, params }),
  createInsightBrand: (data, config = {}) => api.post('/brand/staff/insights/brands', data, config),
  updateInsightBrand: (id, data, config = {}) => api.put(`/brand/staff/insights/brands/${id}`, data, config),
  deleteInsightBrand: (id, config = {}) => api.delete(`/brand/staff/insights/brands/${id}`, config),
  seedInsightBrands: (config = {}) => api.post('/brand/staff/insights/brands/seed', {}, config),
  listInsightUsers: (config = {}) => api.get('/brand/staff/insights/users', config),
  createInsightUser: (data, config = {}) => api.post('/brand/staff/insights/users', data, config),
  updateInsightUser: (id, data, config = {}) => api.put(`/brand/staff/insights/users/${id}`, data, config),
  listInsightInvites: (params = {}, config = {}) => api.get('/brand/staff/insights/invites', { ...config, params }),
  createActivateInvite: (data, config = {}) => api.post('/brand/staff/insights/invites/activate', data, config),
  createResetInvite: (data, config = {}) => api.post('/brand/staff/insights/invites/reset', data, config),
  revokeInsightInvite: (id, config = {}) => api.post(`/brand/staff/insights/invites/${id}/revoke`, {}, config),
  listInsightWeeks: (params = {}, config = {}) => api.get('/brand/staff/insights/weeks', { ...config, params }),
  upsertInsightWeek: (data, config = {}) => api.put('/brand/staff/insights/weeks', data, config),
  insightReadMeta: (config = {}) => api.get('/brand/staff/insights/reads/meta', config),
  listInsightReads: (params = {}, config = {}) => api.get('/brand/staff/insights/reads', { ...config, params }),
  createInsightRead: (data, config = {}) => api.post('/brand/staff/insights/reads', data, config),
  updateInsightRead: (id, data, config = {}) => api.put(`/brand/staff/insights/reads/${id}`, data, config),
  deleteInsightRead: (id, config = {}) => api.delete(`/brand/staff/insights/reads/${id}`, config),
  copyInsightReadsFromLast: (data, config = {}) => api.post('/brand/staff/insights/reads/copy-from-last', data, config),
  getInsightUsage: (params = {}, config = {}) => api.get('/brand/staff/insights/usage', { ...config, params }),
  exportInsightUsageCsv: (params = {}, config = {}) => api.get('/brand/staff/insights/usage/csv', {
    responseType: 'blob',
    ...config,
    params,
  }),
};

/** Staff portal Insights CMS — same method names as adminAPI insight helpers. */
export const brandStaffInsightsAPI = {
  getInsightOverview: brandAPI.getInsightOverview,
  listInsightCompanies: brandAPI.listInsightCompanies,
  createInsightCompany: brandAPI.createInsightCompany,
  updateInsightCompany: brandAPI.updateInsightCompany,
  deleteInsightCompany: brandAPI.deleteInsightCompany,
  listInsightBrands: brandAPI.listInsightBrands,
  createInsightBrand: brandAPI.createInsightBrand,
  updateInsightBrand: brandAPI.updateInsightBrand,
  deleteInsightBrand: brandAPI.deleteInsightBrand,
  seedInsightBrands: brandAPI.seedInsightBrands,
  listInsightUsers: brandAPI.listInsightUsers,
  createInsightUser: brandAPI.createInsightUser,
  updateInsightUser: brandAPI.updateInsightUser,
  listInsightInvites: brandAPI.listInsightInvites,
  createActivateInvite: brandAPI.createActivateInvite,
  createResetInvite: brandAPI.createResetInvite,
  revokeInsightInvite: brandAPI.revokeInsightInvite,
  listInsightWeeks: brandAPI.listInsightWeeks,
  upsertInsightWeek: brandAPI.upsertInsightWeek,
  insightReadMeta: brandAPI.insightReadMeta,
  listInsightReads: brandAPI.listInsightReads,
  createInsightRead: brandAPI.createInsightRead,
  updateInsightRead: brandAPI.updateInsightRead,
  deleteInsightRead: brandAPI.deleteInsightRead,
  copyInsightReadsFromLast: brandAPI.copyInsightReadsFromLast,
  getInsightUsage: brandAPI.getInsightUsage,
  exportInsightUsageCsv: brandAPI.exportInsightUsageCsv,
};

export default api;