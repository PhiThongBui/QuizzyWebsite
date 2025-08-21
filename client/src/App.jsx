/* eslint-disable */
import React from 'react';
import { Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { Layout } from 'antd';
import RequireAuth from '@/components/RequireAuth';

// Components
import AppHeader from '@/components/layout/common/Header';
import AppFooter from '@/components/layout/common/Footer';
import Sidebar from '@/components/layout/Sidebar';
import StudySetAccessGate from '@/components/StudySetAccessGate';
import ProtectedStudySetView from '@/components/ProtectedStudySetView';

// Pages
import Home from '@/pages/public/Home';
import TermsAndPoliciesPublic from '@/pages/public/TermsAndPolicies';
import HelpCenter from '@/pages/public/HelpCenter';
import StudyDashboard from '@/pages/learner/StudyDashboard';
import StudySetPage from '@/pages/learner/StudySetPage';
import CreateStudySet from '@/pages/learner/CreateStudySet';
import EditStudySet from '@/pages/learner/EditStudySet';
import StudyPage from '@/pages/learner/StudyPage';
import Login from '@/pages/public/Login';
import Register from '@/pages/public/Register';
import OTPVerification from '@/pages/public/OTPVerification';
import ForgotPassword from '@/pages/public/ForgotPassword';
import ResetPassword from '@/pages/public/ResetPassword';
import Profile from '@/pages/common/Profile';
import SearchResults from '@/pages/common/SearchResults';
import NotFound from '@/pages/public/NotFound';
import RecentSets from '@/pages/sets/RecentSets';
import CreatedSets from '@/pages/sets/CreatedSets';
import AllFolders from '@/pages/folders/AllFolders';
import CreateFolder from '@/pages/folders/CreateFolder';
import FolderDetails from '@/pages/folders/FolderDetails';
import CreateQuestion from '@/pages/learner/CreateQuestion';
import MyQuestions from '@/pages/learner/MyQuestions';
import QuestionDetailLearner from '@/pages/learner/QuestionDetailLearner';
import ArticleDetail from '@/pages/learner/ArticleDetail';
import ArticleCategory from './pages/learner/ArticleCategory';

// Content Creator pages
import CreatorDashboard from '@/pages/creator/Dashboard';
import TermsAndPolicies from '@/pages/creator/TermsAndPolicies';
import TermsPoliciesDetail from '@/pages/creator/TermsPoliciesDetail';
import AdsManager from '@/pages/creator/AdsManager';

// Supporter pages
import SupporterDashboard from '@/pages/supporter/Dashboard';
import QuestionDetail from '@/pages/supporter/QuestionDetail';
import ArticleManagement from '@/pages/supporter/ArticlesManagement';
import ArticleDetailForSupporter from '@/pages/supporter/ArticleDetail';

// Admin pages
import DashboardAdmin from '@/pages/admin/common/AdminDashboard';
import UsersPage from '@/pages/admin/common/UsersPage';

// Context
import { AuthProvider } from '@/contexts/AuthContext';
import { ROUTER_FE } from '@/constant/ROUTER_FE';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectUser } from '@/redux/slices/userSlice';
import UserLibrary from '@/pages/learner/UserLibrary';

import PopupAd from '@/components/PopupAd'; // modal popup quảng cáo
import GlobalPopupAds from './components/GlobalPopupAds';
import { isRouterByRole } from './libs/utils/routerByRole';
import { ROLE } from './constant/ROLES';
import ChatWidget from '@/components/chatbot/ChatWidget';

const { Content } = Layout;

function App() {
  const location = useLocation();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const userRole = useSelector(selectUser);
  const isLearner = userRole?.role === ROLE.LEARNER;

  return (
    <AuthProvider>
      <Layout className="app-container">
        <AppHeader />

        <Layout>
          {location.pathname === ROUTER_FE.HOME ? null : <Sidebar />}

          <Content className="main-content">
            <Routes>
              <Route
                path={ROUTER_FE.HOME}
                element={isAuthenticated ? <Navigate to={isRouterByRole(userRole.role)} replace /> : <Home />}
              />
              <Route path={ROUTER_FE.TERMS_AND_POLICIES} element={<TermsAndPoliciesPublic />} />

              {/* Protected routes for all users */}
              <Route element={<RequireAuth allowedRoles={[ROLE.ADMIN, ROLE.CONTENT, ROLE.LEARNER, ROLE.SUPPORT]} />}>
                <Route path={ROUTER_FE.PROFILE} element={<Profile />} />
              </Route>

              {/* Protected routes for regular users */}
              <Route element={<RequireAuth allowedRoles={[ROLE.LEARNER]} />}>
                <Route path={ROUTER_FE.DASHBOARD} element={<StudyDashboard />} />
                <Route path={ROUTER_FE.CREATE_STUDY_SET} element={<CreateStudySet />} />
                <Route path={ROUTER_FE.CREATED_SETS} element={<CreatedSets />} />
                <Route path={ROUTER_FE.ALL_FOLDERS} element={<AllFolders />} />
                <Route path={ROUTER_FE.CREATE_FOLDER} element={<CreateFolder />} />
                <Route path={ROUTER_FE.FOLDER_DETAILS} element={<FolderDetails />} />
                <Route path={ROUTER_FE.STUDY_SET_EDIT} element={<EditStudySet />} />
                <Route path={ROUTER_FE.CREATE_QUESTION} element={<CreateQuestion />} />
                <Route path={ROUTER_FE.STUDY_LIBRARY} element={<UserLibrary />} />
                <Route path={ROUTER_FE.MY_QUESTIONS} element={<MyQuestions />} />
                <Route path={ROUTER_FE.QUESTION_DETAIL} element={<QuestionDetailLearner />} />
                <Route path={ROUTER_FE.ARTICLE_DETAIL} element={<ArticleDetail />} />
                <Route path={ROUTER_FE.ARTICLE_CATEGORY} element={<ArticleCategory />} />
              </Route>

              {/* Protected routes for Content */}
              <Route element={<RequireAuth allowedRoles={[ROLE.CONTENT]} />}>
                <Route path={ROUTER_FE.CONTENT_DASHBOARD} element={<CreatorDashboard />} />
                <Route path={ROUTER_FE.CONTENT_TERMS_POLICIES} element={<TermsAndPolicies />} />
                <Route path={ROUTER_FE.CONTENT_TERMS_POLICIES_DETAIL} element={<TermsPoliciesDetail />} />
                <Route path={ROUTER_FE.CONTENT_ADS_MANAGER} element={<AdsManager />} />
              </Route>

              {/* Protected routes for Support */}
              <Route element={<RequireAuth allowedRoles={[ROLE.SUPPORT]} />}>
                <Route path={ROUTER_FE.SUPPORT_DASHBOARD} element={<SupporterDashboard />} />
                <Route path={ROUTER_FE.SUPPORT_TICKET_DETAIL} element={<QuestionDetail />} />
                <Route path={ROUTER_FE.SUPPORT_ARTICLE_MANAGEMENT} element={<ArticleManagement />} />
                <Route path={ROUTER_FE.SUPPORT_ARTICLE_DETAIL} element={<ArticleDetailForSupporter />} />
              </Route>

              {/* Protected routes for Admin */}
              <Route element={<RequireAuth allowedRoles={[ROLE.ADMIN]} />}>
                <Route path={ROUTER_FE.ADMIN_DASHBOARD} element={<DashboardAdmin />} />
                <Route path={ROUTER_FE.ADMIN_USERS} element={<UsersPage />} />
              </Route>

              {/* Semi-public routes */}
              <Route path={ROUTER_FE.RECENT_SETS} element={<RecentSets />} />
              <Route path={ROUTER_FE.SEARCH} element={<SearchResults />} />
              <Route path={ROUTER_FE.STUDY_SET_ACCESS_GATE} element={<StudySetAccessGate />} />
              <Route
                path={ROUTER_FE.STUDY_SET_PAGE}
                element={
                  <ProtectedStudySetView>
                    <StudySetPage />
                  </ProtectedStudySetView>
                }
              />
              <Route
                path={ROUTER_FE.STUDY_PAGE}
                element={
                  <ProtectedStudySetView>
                    <StudyPage />
                  </ProtectedStudySetView>
                }
              />

              {/* Auth routes */}
              <Route
                path={ROUTER_FE.LOGIN}
                element={isAuthenticated ? <Navigate to={isRouterByRole(userRole.role)} replace /> : <Login />}
              />
              <Route
                path={ROUTER_FE.REGISTER}
                element={isAuthenticated ? <Navigate to={isRouterByRole(userRole.role)} replace /> : <Register />}
              />
              <Route
                path={ROUTER_FE.VERIFY_OTP}
                element={isAuthenticated ? <Navigate to={isRouterByRole(userRole.role)} replace /> : <OTPVerification />}
              />
              <Route
                path={ROUTER_FE.FORGOT_PASSWORD}
                element={isAuthenticated ? <Navigate to={isRouterByRole(userRole.role)} replace /> : <ForgotPassword />}
              />
              <Route
                path={ROUTER_FE.RESET_PASSWORD}
                element={isAuthenticated ? <Navigate to={isRouterByRole(userRole.role)} replace /> : <ResetPassword />}
              />

              <Route path="/terms" element={<TermsAndPoliciesPublic />} />
              <Route path={ROUTER_FE.HELP_CENTER} element={<HelpCenter />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Content>
        </Layout>
        <AppFooter />
      </Layout>
      {isLearner && <ChatWidget />}
      {userRole?.role === ROLE.LEARNER && <GlobalPopupAds />}
    </AuthProvider>
  );
}

export default App;
