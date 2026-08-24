import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import SectionPage from "./pages/SectionPage.jsx";
import ComparePage from "./pages/ComparePage.jsx";
import { readUser, writeUser, clearUser } from "./storage.js";

/**
 * App — the single source of truth for the signed-in user. The value and
 * its updater functions are passed down to pages as props (prop drilling)
 * instead of Context, since only useState is used in this app and only
 * one level of components needs them.
 */
export default function App() {
  // readUser() only touches localStorage, so it can run once as the
  // initial state instead of a separate effect + loading step.
  const [user, setUser] = useState(() => readUser());

  function handleLogin(nextUser) {
    writeUser(nextUser);
    setUser(nextUser);
  }

  function handleLogout() {
    clearUser();
    setUser(null);
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            user ? (
              <DashboardPage user={user} onLogout={handleLogout} />
            ) : (
              <LoginPage onLogin={handleLogin} />
            )
          }
        />
        <Route
          path="/investments"
          element={
            user ? (
              <SectionPage sectionId="investments" user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/insurance"
          element={
            user ? (
              <SectionPage sectionId="insurance" user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/government"
          element={
            user ? (
              <SectionPage sectionId="government" user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route
          path="/compare"
          element={
            user ? (
              <ComparePage user={user} onLogout={handleLogout} />
            ) : (
              <Navigate to="/" replace />
            )
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
