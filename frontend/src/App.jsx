import "./App.css";
import { useEffect, useRef } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer.jsx";
import NavBar from "./components/NavBar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { useAuth } from "./context/AuthContext.jsx";
import AssetsPage from "./pages/AssetsPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import RegisterPage from "./pages/RegisterPage.jsx";
import RenewalsPage from "./pages/RenewalsPage.jsx";

// After moving to a new page, put focus on its h1 so screen reader and
// keyboard users start at the top of the new content. The first page load is
// left alone so "Skip to main content" stays the first stop.
function useFocusHeadingOnNavigate() {
  const { pathname } = useLocation();
  const previousPath = useRef(pathname);

  useEffect(() => {
    if (previousPath.current === pathname) {
      return undefined;
    }
    previousPath.current = pathname;
    let frame;
    let attempts = 0;
    // The h1 may appear a moment later, after a redirect or a loading state.
    const focusHeading = () => {
      const heading = document.querySelector("main h1");
      if (heading) {
        heading.focus();
      } else if (attempts < 60) {
        attempts += 1;
        frame = requestAnimationFrame(focusHeading);
      }
    };
    frame = requestAnimationFrame(focusHeading);
    return () => cancelAnimationFrame(frame);
  }, [pathname]);
}

function App() {
  const { loadError } = useAuth();
  useFocusHeadingOnNavigate();

  return (
    <div className="app">
      <a className="skip-link btn-approve" href="#main">
        Skip to main content
      </a>
      <NavBar />
      <main id="main" className="app-main" tabIndex={-1}>
        {loadError && (
          <p className="alert alert-error" role="alert">
            {loadError}
          </p>
        )}
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/assets" element={<AssetsPage />} />
            <Route path="/renewals" element={<RenewalsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

App.propTypes = {};

export default App;
