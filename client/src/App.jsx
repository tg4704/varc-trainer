import { lazy, Suspense, useEffect } from "react";
import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import DashboardSkeleton from "./components/DashboardSkeleton.jsx";
import TopNav from "./components/TopNav.jsx";
import CookieConsent from "./components/CookieConsent.jsx";
import UpgradePrompt from "./components/UpgradePrompt.jsx";
import MobileNotice from "./components/MobileNotice.jsx";
import { AuthProvider } from "./auth.jsx";
import { NavGuardProvider } from "./navGuard.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import Pricing from "./pages/Pricing.jsx";
import Blog from "./pages/Blog.jsx";
import Privacy from "./pages/Privacy.jsx";
import Terms from "./pages/Terms.jsx";
import Refunds from "./pages/Refunds.jsx";
import Cookies from "./pages/Cookies.jsx";
import FAQ from "./pages/FAQ.jsx";
import Register from "./pages/Register.jsx";
import VerifyEmail from "./pages/VerifyEmail.jsx";
import ForgotPassword from "./pages/ForgotPassword.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import OAuthCallback from "./screens/auth/OAuthCallback.jsx";
import SessionSetup from "./pages/SessionSetup.jsx";
import Results from "./pages/Results.jsx";
import SessionReview from "./pages/SessionReview.jsx";
import ProfileCustomize from "./pages/ProfileCustomize.jsx";
import MyPlan from "./pages/MyPlan.jsx";
// My Questions is temporarily disabled (see routes below) - imports dropped
// so its chunk isn't pulled into the main bundle. Re-add when re-enabling.
import CoachLanding from "./pages/CoachLanding.jsx";
import CoachPractice from "./pages/CoachPractice.jsx";
import CoachSummary from "./pages/CoachSummary.jsx";
import CoachHistory from "./pages/CoachHistory.jsx";
import ChooseUsername from "./pages/ChooseUsername.jsx";
import NotFound from "./pages/NotFound.jsx";
// ── Revamp (MVP_PLAN.md): the paper app. New screens live in src/screens,
// the design system in src/paper. Old pages above stay until M14 deletes them.
import PaperLayout from "./paper/PaperLayout.jsx";
import Home from "./screens/home/Home.jsx";
import Room from "./screens/rooms/Room.jsx";
import DrillPage from "./screens/drill/DrillPage.jsx";
import SkillPage from "./screens/skill/SkillPage.jsx";
import FormulasPage from "./screens/formulas/FormulasPage.jsx";
import DailyPage from "./screens/daily/DailyPage.jsx";
import ResultPage from "./screens/drill/ResultPage.jsx";
import PaperLogin from "./screens/Login.jsx";
import { MockFormPage, MockReportPage, MockSamplePage, MocksHome } from "./screens/mocks/MockPages.jsx";
import { SprintLobby, SprintRoom } from "./screens/sprint/SprintPage.jsx";
import DiscussPage from "./screens/daily/DiscussPage.jsx";
import ProgressPage from "./screens/progress/ProgressPage.jsx";
import LeaderboardPage from "./screens/leaderboard/LeaderboardPage.jsx";
import ProfilePage from "./screens/profile/ProfilePage.jsx";

// Wraps React.lazy so a failed chunk import (stale client after a new deploy -
// the old chunk hash no longer exists on the server) triggers a one-time full
// reload to fetch the fresh index.html + matching chunks, instead of crashing.
// A sessionStorage flag prevents an infinite reload loop on a genuine failure.
function lazyWithReload(factory) {
  return lazy(() =>
    factory().catch((err) => {
      const KEY = "chunk_reload_once";
      if (!sessionStorage.getItem(KEY)) {
        sessionStorage.setItem(KEY, "1");
        window.location.reload();
        return new Promise(() => {}); // hang until reload takes over
      }
      throw err;
    })
  );
}

const Dashboard = lazyWithReload(() => import("./pages/Dashboard.jsx"));

// Admin pages - lazy-loaded so the bundle stays small for regular users.
const AdminLayout         = lazyWithReload(() => import("./pages/admin/AdminLayout.jsx"));
const AdminOverview       = lazyWithReload(() => import("./pages/admin/AdminOverview.jsx"));
const AdminUsers          = lazyWithReload(() => import("./pages/admin/AdminUsers.jsx"));
const AdminUserDetail     = lazyWithReload(() => import("./pages/admin/AdminUserDetail.jsx"));
const AdminUserDashboard  = lazyWithReload(() => import("./pages/admin/AdminUserDashboard.jsx"));
const AdminQuestions      = lazyWithReload(() => import("./pages/admin/AdminQuestions.jsx"));
const AdminQuestionEditor = lazyWithReload(() => import("./pages/admin/AdminQuestionEditor.jsx"));
const AdminPassages       = lazyWithReload(() => import("./pages/admin/AdminPassages.jsx"));
const AdminPassageDetail  = lazyWithReload(() => import("./pages/admin/AdminPassageDetail.jsx"));
const AdminTrash          = lazyWithReload(() => import("./pages/admin/AdminTrash.jsx"));
const AdminImport         = lazyWithReload(() => import("./pages/admin/AdminImport.jsx"));
const AdminCosts          = lazyWithReload(() => import("./pages/admin/AdminCosts.jsx"));
const AdminPayments       = lazyWithReload(() => import("./pages/admin/AdminPayments.jsx"));
const AdminPrompts        = lazyWithReload(() => import("./pages/admin/AdminPrompts.jsx"));
const AdminBulletins      = lazyWithReload(() => import("./pages/admin/AdminBulletins.jsx"));
const AdminDiscussion     = lazyWithReload(() => import("./pages/admin/AdminDiscussion.jsx"));
const AdminLogs           = lazyWithReload(() => import("./pages/admin/AdminLogs.jsx"));
const AdminFlags          = lazyWithReload(() => import("./pages/admin/AdminFlags.jsx"));
const AdminFeedback       = lazyWithReload(() => import("./pages/admin/AdminFeedback.jsx"));
const AdminReports        = lazyWithReload(() => import("./pages/admin/AdminReports.jsx"));
const AdminFunnel         = lazyWithReload(() => import("./pages/admin/AdminFunnel.jsx"));
const AdminItems          = lazyWithReload(() => import("./pages/admin/AdminItems.jsx"));
const AdminDaily          = lazyWithReload(() => import("./pages/admin/AdminDaily.jsx"));
const AdminSprints        = lazyWithReload(() => import("./pages/admin/AdminSprints.jsx"));

const AdminLoading = (
  <div className="max-w-6xl mx-auto px-4 py-16 text-center text-muted-foreground">
    Loading admin…
  </div>
);

// Legacy (pre-revamp) screens: one universal top nav (TopNav) for every
// non-session page - no persistent nav on the auth family (AuthShell shows
// its own brand mark), and /coach/practice renders its own in-session bar.
// The paper screens use PaperLayout instead and never see this.
const NO_NAV_ROUTES = [
  "/register", "/verify-email", "/forgot-password", "/reset-password",
  "/choose-username",
  "/coach/practice",
];

function AppNav() {
  const { pathname } = useLocation();
  if (NO_NAV_ROUTES.includes(pathname)) return null;
  return <TopNav />;
}

// React Router v6 does not reset scroll on navigation - without this, a new
// route mounts already scrolled to the previous page's offset. Keyed on
// pathname only (not hash) so in-page anchor links (e.g. /#toolkit) still work.
function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      // Anchor navigation (e.g. arriving at /#why from another page): wait a
      // frame for the target section to mount, then scroll it into view.
      const id = hash.slice(1);
      requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

// The old app's dark shell: legacy nav, the dark page wrapper, and the
// notices that only make sense there (the "better on a bigger screen" notice
// contradicts the mobile-first paper app; UpgradePrompt is billing, dormant).
function LegacyLayout() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppNav />
      <main>
        <Outlet />
      </main>
      <UpgradePrompt />
      <MobileNotice />
    </div>
  );
}

function AppShell() {
  return (
    <NavGuardProvider>
    <ScrollToTop />
    <ErrorBoundary>
    <Routes>
      {/* ── Paper app (revamp, MVP_PLAN.md §3.17) ─────────────────────── */}
      <Route element={<PaperLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/qa" element={<Room section="qa" />} />
        <Route path="/qa/formulas" element={<FormulasPage />} />
        <Route path="/dilr" element={<Room section="dilr" />} />
        <Route path="/varc" element={<Room section="varc" />} />
        <Route path="/practice/:skillId" element={<SkillPage />} />
        <Route path="/drill/:skillId" element={<DrillPage />} />
        <Route path="/drill/:skillId/result" element={<ResultPage />} />
        <Route path="/login" element={<PaperLogin />} />
        <Route path="/oauth-callback" element={<OAuthCallback />} />
        <Route path="/sprint" element={<SprintLobby />} />
        <Route path="/sprint/:id" element={<SprintRoom />} />
        {/* the skill list now lives in the section rooms; the daily and the
            Sprint in the top bar's Today panel; Mock Doctor in the profile menu */}
        <Route path="/practice" element={<Navigate to="/" replace />} />
        <Route path="/daily" element={<Navigate to="/daily/today" replace />} />
        <Route path="/daily/:key" element={<DailyPage />} />
        <Route path="/daily/:key/discuss" element={<DiscussPage />} />
        <Route path="/mocks" element={<MocksHome />} />
        <Route path="/mocks/new" element={<MockFormPage />} />
        <Route path="/mocks/sample" element={<MockSamplePage />} />
        <Route path="/mocks/:id" element={<MockReportPage />} />
        <Route path="/mocks/:id/edit" element={<MockFormPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
      </Route>

      {/* ── Legacy app (deleted in M14) ───────────────────────────────── */}
      <Route element={<LegacyLayout />}>
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/refunds" element={<Refunds />} />
          <Route path="/cookies" element={<Cookies />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/setup"     element={<ProtectedRoute><SessionSetup /></ProtectedRoute>} />
          <Route path="/results"        element={<ProtectedRoute><Results /></ProtectedRoute>} />
          <Route path="/session-review" element={<ProtectedRoute><SessionReview /></ProtectedRoute>} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Suspense fallback={<DashboardSkeleton />}><Dashboard /></Suspense>
              </ProtectedRoute>
            }
          />
          <Route path="/profile/customize" element={<ProtectedRoute><ProfileCustomize /></ProtectedRoute>} />
          <Route path="/my-plan"         element={<ProtectedRoute><MyPlan /></ProtectedRoute>} />
          {/* My Questions temporarily disabled - routes redirect to Dashboard
              rather than 404ing on any old bookmarked/shared links. */}
          <Route path="/my-questions"     element={<Navigate to="/dashboard" replace />} />
          <Route path="/my-questions/new" element={<Navigate to="/dashboard" replace />} />
          <Route path="/my-questions/:id" element={<Navigate to="/dashboard" replace />} />

          {/* ── VARC Coach ──────────────────────────────────────────── */}
          <Route path="/coach"          element={<ProtectedRoute><CoachLanding /></ProtectedRoute>} />
          <Route path="/coach/practice" element={<ProtectedRoute><CoachPractice /></ProtectedRoute>} />
          <Route path="/coach/summary"  element={<ProtectedRoute><CoachSummary /></ProtectedRoute>} />
          <Route path="/coach/history"  element={<ProtectedRoute><CoachHistory /></ProtectedRoute>} />

          {/* ── Auth extras ──────────────────────────────────────────── */}
          <Route path="/choose-username" element={<ProtectedRoute><ChooseUsername /></ProtectedRoute>} />

          {/* ── Admin ───────────────────────────────────────────────── */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <Suspense fallback={AdminLoading}><AdminLayout /></Suspense>
              </AdminRoute>
            }
          >
            <Route index                       element={<Suspense fallback={AdminLoading}><AdminOverview /></Suspense>} />
            <Route path="users"                element={<Suspense fallback={AdminLoading}><AdminUsers /></Suspense>} />
            <Route path="users/:id"            element={<Suspense fallback={AdminLoading}><AdminUserDetail /></Suspense>} />
            <Route path="users/:id/dashboard"  element={<Suspense fallback={AdminLoading}><AdminUserDashboard /></Suspense>} />
            <Route path="questions"            element={<Suspense fallback={AdminLoading}><AdminQuestions /></Suspense>} />
            <Route path="questions/new"        element={<Suspense fallback={AdminLoading}><AdminQuestionEditor /></Suspense>} />
            <Route path="questions/:id"        element={<Suspense fallback={AdminLoading}><AdminQuestionEditor /></Suspense>} />
            <Route path="passages"             element={<Suspense fallback={AdminLoading}><AdminPassages /></Suspense>} />
            <Route path="passages/:id"         element={<Suspense fallback={AdminLoading}><AdminPassageDetail /></Suspense>} />
            <Route path="deleted"              element={<Suspense fallback={AdminLoading}><AdminTrash /></Suspense>} />
            <Route path="import"               element={<Suspense fallback={AdminLoading}><AdminImport /></Suspense>} />
            <Route path="payments"             element={<Suspense fallback={AdminLoading}><AdminPayments /></Suspense>} />
            <Route path="costs"                element={<Suspense fallback={AdminLoading}><AdminCosts /></Suspense>} />
            <Route path="prompts"              element={<Suspense fallback={AdminLoading}><AdminPrompts /></Suspense>} />
            <Route path="bulletins"            element={<Suspense fallback={AdminLoading}><AdminBulletins /></Suspense>} />
            <Route path="discussion"           element={<Suspense fallback={AdminLoading}><AdminDiscussion /></Suspense>} />
            <Route path="logs"                 element={<Suspense fallback={AdminLoading}><AdminLogs /></Suspense>} />
            <Route path="flags"                element={<Suspense fallback={AdminLoading}><AdminFlags /></Suspense>} />
            <Route path="feedback"             element={<Suspense fallback={AdminLoading}><AdminFeedback /></Suspense>} />
            <Route path="reports"              element={<Suspense fallback={AdminLoading}><AdminReports /></Suspense>} />
            <Route path="funnel"               element={<Suspense fallback={AdminLoading}><AdminFunnel /></Suspense>} />
            <Route path="items"                element={<Suspense fallback={AdminLoading}><AdminItems /></Suspense>} />
            <Route path="daily"                element={<Suspense fallback={AdminLoading}><AdminDaily /></Suspense>} />
            <Route path="sprints"              element={<Suspense fallback={AdminLoading}><AdminSprints /></Suspense>} />
          </Route>

          {/* Catch-all 404 - must stay last so it only matches unknown URLs. */}
          <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
    </ErrorBoundary>
    <CookieConsent />
    </NavGuardProvider>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
