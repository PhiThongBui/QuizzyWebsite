const API_BE = {
  LOGIN: 'login',
  REGISTER: 'register',
  VERIFY_OTP: 'verify-otp',
  RESEND_OTP: 'resend-otp',
  LOGOUT: 'logout',
  REFRESH_TOKEN: 'refresh-token',
  FORGOT_PASSWORD: 'forgot-password',
  RESET_PASSWORD: 'reset-password',
  CHANGE_PASSWORD: 'change-password',
  UPDATE_PROFILE: 'profile',
  UPLOAD_AVATAR: 'avatar',
  GOOGLE_LOGIN: 'google-login',
  FETCH_FOLDER_DETAILS: 'folder/:id',

  // Search API
  SEARCH: 'search',

  // Statistical APIs
  GET_USER_STATISTICS: 'statistical',

  // Study Set APIs
  GET_STARRED_SETS: 'study-set/stars',

  // Session APIs
  SESSION_START: 'start',
  SESSION_PROGRESS: 'session/progress',
  SESSION_STATUS: 'session/:sessionId',
  SESSION_COMPLETE: 'session/:sessionId/complete',

  //static
  STATIC_PAGE: 'page',
  STATIC_PAGE_CREATE: '/page/create',
  STATIC_PAGE_UPDATE: 'page/update',
  STATIC_PAGE_DELETE: 'page/delete',
  STATIC_PAGE_RECENT: 'page/get-recent-policies',
  TOTAL_POLICIES: 'total-policies',
  STATIC_PAGE_BY_ID: 'page',
  STATIC_PAGE_REVISIONS: 'page-revisions',
  TOTAL_ACTIVE_POLICIES: 'total-active-policies',
  TOTAL_DRAFT_POLICIES: 'total-draft-policies',
  STATIC_PAGE_BY_CATEGORY: 'page/static-page',

  //ads
  ADS: '/ads',
  ADS_CREATE: 'ads/create',
  ADS_UPDATE: 'ads/update',
  ADS_DELETE: 'ads/delete',
  ADS_UPDATE_STATUS: 'ads/update-status',
  ADS_PAGE: 'ads/page',
  ADS_PAGES: 'ads/pages',
  TOTAL_ADS: 'ads/total',
  ADS_RECENT: 'ads/recent',
};

export default API_BE;
