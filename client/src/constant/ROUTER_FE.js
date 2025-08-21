export const ROUTER_FE = {
  // guest
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_OTP: '/verify-otp',
  SEARCH: '/search',

  // learner
  DASHBOARD: '/dashboard',
  RECENT_SETS: '/sets/recent',
  STUDY_SET_ACCESS_GATE: `/sets/:id`,
  STUDY_SET_PAGE: `/sets/:id/view`,
  STUDY_PAGE: `/sets/:id/:mode`,
  CREATE_STUDY_SET: '/sets/create',
  CREATED_SETS: '/sets/created',
  ALL_FOLDERS: '/folders/all',
  CREATE_FOLDER: '/folders/create',
  FOLDER_DETAILS: `/folders/:id`,
  STUDY_SET_DETAIL: `/sets/:id/detail`,
  STUDY_SET_EDIT: `/sets/:id/edit`,
  STUDY_SET_CREATE: '/sets/create',
  CREATE_QUESTION: '/questions/create',
  STUDY_LIBRARY: '/library/:id',
  MY_QUESTIONS: '/questions/my-questions',
  QUESTION_DETAIL: '/questions/:id',
  HELP_CENTER: '/help',
  ARTICLE_DETAIL: '/help/articles/:id',
  ARTICLE_CATEGORY: '/help/category/:id',

  // admin
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_USERS: '/admin/users',
  ADMIN_USER_DETAIL: `/admin/users/:id`,
  ADMIN_SETTINGS: '/admin/settings',

  // content
  CONTENT_DASHBOARD: '/creator/dashboard',
  CONTENT_TERMS_POLICIES: '/creator/terms-policies',
  CONTENT_TERMS_POLICIES_DETAIL: `/creator/terms-policies/:id`,
  CONTENT_ADS_MANAGER: '/creator/ads-manager',

  // support
  SUPPORT_DASHBOARD: '/supporter/dashboard',
  SUPPORT_TICKET_DETAIL: '/supporter/tickets/:id',
  SUPPORT_ARTICLE_MANAGEMENT: '/supporter/articles',
  SUPPORT_ARTICLE_DETAIL: '/supporter/articles/:id',

  // common roles
  PROFILE: '/profile',
  TERMS_AND_POLICIES: '/terms-and-policies',

  NOT_FOUND: '/not-found',
};
