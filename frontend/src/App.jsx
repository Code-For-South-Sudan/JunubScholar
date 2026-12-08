import { Route, Routes } from 'react-router-dom';
import { SiteLayout } from './components/SiteLayout.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { ScholarshipsPage } from './pages/ScholarshipsPage.jsx';
import { AboutPage, AuthPage, ContactPage, NotFoundPage, PasswordRecoveryPage } from './pages/InfoPages.jsx';
import { PrivacyPage, TermsPage } from './pages/LegalPages.jsx';
import { OpportunityPage } from './pages/OpportunityPage.jsx';
import { StudentDashboardPage } from './pages/StudentDashboardPage.jsx';
import { AdminDashboardPage } from './pages/AdminDashboardPage.jsx';
import { AdminScholarshipsPage } from './pages/AdminScholarshipsPage.jsx';
import { AdminScholarshipFormPage } from './pages/AdminScholarshipFormPage.jsx';
import { AdminVerificationPage } from './pages/AdminVerificationPage.jsx';
import { AdminLoginPage } from './pages/AdminLoginPage.jsx';
import { AdminGate, AdminLayout } from './components/AdminLayout.jsx';
import { ApplicationsPage, ProfilePage, RecommendationsPage, SavedPage } from './pages/StudentPages.jsx';

export default function App() {
  return <Routes>
    <Route element={<SiteLayout />}>
      <Route index element={<HomePage />} />
      <Route path="scholarships" element={<ScholarshipsPage />} />
      <Route path="scholarships/:slug" element={<OpportunityPage />} />
      <Route path="about" element={<AboutPage />} />
      <Route path="contact" element={<ContactPage />} />
      <Route path="terms" element={<TermsPage />} />
      <Route path="privacy" element={<PrivacyPage />} />
      <Route path="login" element={<AuthPage mode="login" />} />
      <Route path="register" element={<AuthPage mode="register" />} />
      <Route path="forgot-password" element={<PasswordRecoveryPage />} />
      <Route path="reset-password" element={<PasswordRecoveryPage reset />} />
      <Route path="dashboard" element={<StudentDashboardPage />} />
      <Route path="saved" element={<SavedPage />} />
      <Route path="applications" element={<ApplicationsPage />} />
      <Route path="recommendations" element={<RecommendationsPage />} />
      <Route path="profile" element={<ProfilePage />} />
      <Route path="*" element={<NotFoundPage />} />
    </Route>
    <Route path="admin/login" element={<AdminLoginPage />} />
    <Route element={<AdminGate />}>
      <Route path="admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="scholarships" element={<AdminScholarshipsPage />} />
        <Route path="scholarships/new" element={<AdminScholarshipFormPage />} />
        <Route path="scholarships/:id/edit" element={<AdminScholarshipFormPage />} />
        <Route path="verification" element={<AdminVerificationPage />} />
      </Route>
    </Route>
  </Routes>;
}
