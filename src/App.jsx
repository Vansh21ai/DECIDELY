import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AppLayout, ProtectedRoute } from "./components/layout.jsx";
import { PolicyDetailProvider } from "./components/policy.jsx";
import { Spinner } from "./components/ui.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import { AuthProvider, ToastProvider } from "./state.jsx";

const ComparePage = lazy(() => import("./pages/ComparePage.jsx"));
const DashboardPage = lazy(() => import("./pages/DashboardPage.jsx"));
const InvestmentsPage = lazy(() => import("./pages/InvestmentsPage.jsx"));
const PlannerPage = lazy(() => import("./pages/PlannerPage.jsx"));
const SchemePage = lazy(() => import("./pages/SchemePage.jsx"));
const FeaturesPage = lazy(() => import("./pages/FeaturesPage.jsx"));

/* ============================================================
   NotFoundPage
   ============================================================ */

/** 404 page for any path that no route matches. Use the navbar to move on. */
function NotFoundPage() {
  const { pathname } = useLocation();
  return (
    <section className="notfound">
      <span className="notfound__code">404</span>
      <h1>We couldn't find that page</h1>
      <p>
        There is nothing at <code>{pathname}</code>. Use the menu at the top to continue.
      </p>
    </section>
  );
}

/* ============================================================
   App
   ============================================================ */

/**
 * Route map — the ONLY place users change page is the navbar, so each
 * navbar item is exactly one route. Everything else (details, investment
 * views, compare) happens on the page itself with tabs and popups.
 *   /login         public
 *   /              dashboard          (signed in, inside AppLayout)
 *   /investments   portfolio | explore funds  (tabs)
 *   /compare       every scheme and product in detail + optional questionnaire
 *   *              404
 */
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <PolicyDetailProvider>
            <Suspense fallback={<Spinner label="Loading page…" />}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />

              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route index element={<DashboardPage />} />
                  <Route path="investments" element={<InvestmentsPage />} />
                  <Route path="compare" element={<ComparePage />} />
                  <Route path="planner" element={<PlannerPage />} />
                  <Route path="schemes/:id" element={<SchemePage />} />
                  <Route path="features" element={<FeaturesPage />} />
                  <Route path="dashboard" element={<Navigate to="/" replace />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Route>
            </Routes>
            </Suspense>
          </PolicyDetailProvider>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
