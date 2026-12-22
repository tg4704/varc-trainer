import { lazy, Suspense, useEffect } from "react";
import TutorialRound from "./tour/TutorialRound.jsx";
import { Routes, Route, Navigate, Outlet, Link, useLocation, useParams } from "react-router-dom";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import CookieConsent from "./components/CookieConsent.jsx";
import { AuthProvider } from "./auth.jsx";
import { NavGuardProvider } from "./navGuard.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import Privacy from "./pages/Privacy.jsx";
import Terms from "./pages/Terms.jsx";
import Cookies from "./pages/Cookies.jsx";
import NotFound from "./pages/NotFound.jsx";
import OAuthCallback from "./screens/auth/OAuthCallback.jsx";
// The paper app (MVP_PLAN.md): screens in src/screens, the design system in
// src/paper. The old app's pages were deleted in M14; only the admin keeps
// the old dark look.
import PaperLayout from "./paper/PaperLayout.jsx";
import Home from "./screens/home/Home.jsx";
import Room from "./screens/rooms/Room.jsx";
import DrillPage from "./screens/drill/DrillPage.jsx";
import SkillPage from "./screens/skill/SkillPage.jsx";
const TryLevelPage = lazyWithReload(() => import("./screens/admin/TryLevelPage.jsx"));
import FormulasPage from "./screens/formulas/FormulasPage.jsx";
import DailyPage from "./screens/daily/DailyPage.jsx";
import ResultPage from "./screens/drill/ResultPage.jsx";
import PaperLogin from "./screens/Login.jsx";
import { MockFormPage, MockReportPage, MockSamplePage, MocksHome } from "./screens/mocks/MockPages.jsx";
import { SprintLobby, SprintRoom } from "./screens/sprint/SprintPage.jsx";
import DailyPast from "./screens/daily/DailyPast.jsx";
import ProgressPage, { ProgressBadges } from "./screens/progress/ProgressPage.jsx";
import WeekPage from "./screens/week/WeekPage.jsx";
import { MixedLobby, MixedRoom } from "./screens/mixed/MixedPages.jsx";
import UpdatesPage from "./screens/updates/UpdatesPage.jsx";
import ShopPage from "./screens/shop/ShopPage.jsx";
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

// Admin pages - lazy-loaded so the bundle stays small for regular users.
const AdminLayout         = lazyWithReload(() => import("./pages/admin/AdminLayout.jsx"));
const AdminOverview       = lazyWithReload(() => import("./pages/admin/AdminOverview.jsx"));
const AdminUsers          = lazyWithReload(() => import("./pages/admin/AdminUsers.jsx"));
const AdminUserDetail     = lazyWithReload(() => import("./pages/admin/AdminUserDetail.jsx"));
const AdminQuestions      = lazyWithReload(() => import("./pages/admin/AdminQuestions.jsx"));
const AdminQuestionEditor = lazyWithReload(() => import("./pages/admin/AdminQuestionEditor.jsx"));
const AdminPassages       = lazyWithReload(() => import("./pages/admin/AdminPassages.jsx"));
const AdminPassageDetail  = lazyWithReload(() => import("./pages/admin/AdminPassageDetail.jsx"));
const AdminTrash          = lazyWithReload(() => import("./pages/admin/AdminTrash.jsx"));
const AdminImport         = lazyWithReload(() => import("./pages/admin/AdminImport.jsx"));
const AdminCosts          = lazyWithReload(() => import("./pages/admin/AdminCosts.jsx"));
const AdminBulletins      = lazyWithReload(() => import("./pages/admin/AdminBulletins.jsx"));
const AdminLogs           = lazyWithReload(() => import("./pages/admin/AdminLogs.jsx"));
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

// The admin keeps the old dark look (shadcn components on the dark tokens).
// Its own bar replaces the old app's TopNav, whose links are gone.
const ADMIN_FONTS =
  "https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400..600&family=Instrument+Sans:wght@400..700&family=IBM+Plex+Mono:wght@400;500;600&display=swap";
function AdminShell() {
  useEffect(() => {
    if (document.querySelector("link[data-admin-fonts]")) return;
    const l = Object.assign(document.createElement("link"), { rel: "stylesheet", href: ADMIN_FONTS });
    l.dataset.adminFonts = "";
    document.head.append(l);
  }, []);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-12 flex items-center justify-between text-sm">
          <Link to="/admin" className="font-semibold text-foreground">Graspr admin</Link>
          <Link to="/" className="text-muted-foreground hover:text-foreground underline">Back to the app</Link>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  );
}

// Old addresses (bookmarks, search results, emails) go to the closest new
// page. The server sends the same ones as 301s in production (index.js).
export const OLD_ROUTES = [
  ["/pricing", "/"], ["/my-plan", "/profile"], ["/refunds", "/terms"],
  ["/blog", "/"], ["/faq", "/"],
  ["/register", "/login"], ["/verify-email", "/login"], ["/forgot-password", "/login"],
  ["/reset-password", "/login"], ["/choose-username", "/profile"], ["/profile/customize", "/profile"],
  ["/setup", "/"], ["/results", "/progress"], ["/session-review", "/progress"],
  ["/dashboard", "/progress"], ["/my-questions/*", "/progress"],
  ["/coach/*", "/varc"],
];

function ToUser() {
  const { id } = useParams();
  return <Navigate to={`/admin/users/${id}`} replace />;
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
        <Route path="/tour/practice" element={<TutorialRound />} />
        <Route path="/login" element={<PaperLogin />} />
        <Route path="/oauth-callback" element={<OAuthCallback />} />
        <Route path="/sprint" element={<SprintLobby />} />
        <Route path="/sprint/:id" element={<SprintRoom />} />
        {/* the skill list now lives in the section rooms; the daily and the
            Sprint in the top bar's Today panel; Mock Doctor in the profile menu */}
        <Route path="/practice" element={<Navigate to="/" replace />} />
        <Route path="/daily" element={<Navigate to="/daily/today" replace />} />
        <Route path="/daily/past" element={<DailyPast />} />
        <Route path="/daily/:key" element={<DailyPage />} />
        {/* discussions are off for now (R1, 15 Dec); their old addresses go to the day or home */}
        <Route path="/daily/:key/discuss" element={<BackToDay />} />
        <Route path="/discuss/*" element={<Navigate to="/" replace />} />
        <Route path="/mocks" element={<MocksHome />} />
        <Route path="/mocks/new" element={<MockFormPage />} />
        <Route path="/mocks/sample" element={<MockSamplePage />} />
        <Route path="/mocks/:id" element={<MockReportPage />} />
        <Route path="/mocks/:id/edit" element={<MockFormPage />} />
        <Route path="/progress" element={<ProgressPage />} />
        <Route path="/progress/week" element={<WeekPage />} />
        <Route path="/mixed" element={<MixedLobby />} />
        <Route path="/mixed/:id" element={<MixedRoom />} />
        <Route path="/updates" element={<UpdatesPage />} />
        <Route path="/shop" element={<ShopPage />} />
        <Route path="/progress/badges" element={<ProgressBadges />} />
        <Route path="/leaderboard" element={<LeaderboardPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/privacy" element={<Privacy />} />
        <Route path="/terms" element={<Terms />} />
        <Route path="/cookies" element={<Cookies />} />
        {/* admin only, but on paper so questions look as students see them */}
        <Route path="/admin/try" element={<AdminRoute><Suspense fallback={null}><TryLevelPage /></Suspense></AdminRoute>} />
        {OLD_ROUTES.map(([from, to]) => (
          <Route key={from} path={from} element={<Navigate to={to} replace />} />
        ))}
        {/* Catch-all 404: must stay last so it only matches unknown URLs. */}
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* ── Admin ─────────────────────────────────────────────────────── */}
      <Route element={<AdminShell />}>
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
            <Route path="users/:id/dashboard"  element={<ToUser />} />
            <Route path="questions"            element={<Suspense fallback={AdminLoading}><AdminQuestions /></Suspense>} />
            <Route path="questions/new"        element={<Suspense fallback={AdminLoading}><AdminQuestionEditor /></Suspense>} />
            <Route path="questions/:id"        element={<Suspense fallback={AdminLoading}><AdminQuestionEditor /></Suspense>} />
            <Route path="passages"             element={<Suspense fallback={AdminLoading}><AdminPassages /></Suspense>} />
            <Route path="passages/:id"         element={<Suspense fallback={AdminLoading}><AdminPassageDetail /></Suspense>} />
            <Route path="deleted"              element={<Suspense fallback={AdminLoading}><AdminTrash /></Suspense>} />
            <Route path="import"               element={<Suspense fallback={AdminLoading}><AdminImport /></Suspense>} />
            {/* Payments and AI Prompts are hidden while billing is off (MVP_PLAN.md §3.21) */}
            <Route path="payments"             element={<Navigate to="/admin" replace />} />
            <Route path="costs"                element={<Suspense fallback={AdminLoading}><AdminCosts /></Suspense>} />
            <Route path="prompts"              element={<Navigate to="/admin" replace />} />
            <Route path="bulletins"            element={<Suspense fallback={AdminLoading}><AdminBulletins /></Suspense>} />
            <Route path="logs"                 element={<Suspense fallback={AdminLoading}><AdminLogs /></Suspense>} />
            <Route path="flags"                element={<Navigate to="/admin/reports" replace />} />
            <Route path="feedback"             element={<Suspense fallback={AdminLoading}><AdminFeedback /></Suspense>} />
            <Route path="reports"              element={<Suspense fallback={AdminLoading}><AdminReports /></Suspense>} />
            <Route path="funnel"               element={<Suspense fallback={AdminLoading}><AdminFunnel /></Suspense>} />
            <Route path="items"                element={<Suspense fallback={AdminLoading}><AdminItems /></Suspense>} />
            <Route path="daily"                element={<Suspense fallback={AdminLoading}><AdminDaily /></Suspense>} />
            <Route path="sprints"              element={<Suspense fallback={AdminLoading}><AdminSprints /></Suspense>} />
          </Route>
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

// /daily/:key/discuss, from before discussions were switched off
function BackToDay() {
  const { key } = useParams();
  return <Navigate to={`/daily/${key}`} replace />;
}
