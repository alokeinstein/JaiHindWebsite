import { lazy, Suspense, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Routes, Route, Navigate, useNavigationType, useLocation } from "react-router-dom";

import { saveScrollPosition, getSavedScrollPosition } from "./Utility/mediaRegistry.js";
import { login } from "./Redux/authSlice.js";
import { ProtectedRoutes } from "./Utility/ProtectedRoute";
import { usePageTracking } from "./Utility/useAnalytics.js";

// ==================== PUBLIC WEBSITE IMPORTS ====================
import LandingPage from './Components/LandingPage';
const AboutMain = lazy(() => import('./Components/About Page/AboutMain'));
const TejuJourneyPage = lazy(() => import('./Components/LeadershipJourney/TejuJourneyPage'));
const ProductMain = lazy(() => import("./Components/Product Page/ProductMain"));
const OurCore = lazy(() => import('./Components/Our Core/OurCore'));
const CareersPage = lazy(() => import('./Components/Careers'));

// ==================== ADMIN PANEL IMPORTS ====================
// Auth
const Welcome = lazy(() => import("./AdminComponents/Welcome.jsx"));
const ForgotPassword = lazy(() => import('./AdminComponents/ForgetPassword.jsx'));

// Layout & Dashboard
const AdminDashBoard = lazy(() => import("./AdminComponents/AdminDashboard/AdminDashboard"));
const Dashboard = lazy(() => import("./AdminComponents/MainComponents/Dashboard"));
const UserManagementSection = lazy(() => import("./AdminComponents/MainComponents/Settings"));

// Landing Page Sections
const BannerSliderSection = lazy(() => import("./AdminComponents/Sections/LandingPage/BannerSliderSection"));
const GroupCompaniesSection = lazy(() => import("./AdminComponents/Sections/LandingPage/GroupCompaniesSection"));
const OurStrengthSection = lazy(() => import("./AdminComponents/Sections/LandingPage/OurStrengthSection"));
const LandingProductSection = lazy(() => import("./AdminComponents/Sections/LandingPage/LandingProductSection"));
const OurClientSection = lazy(() => import("./AdminComponents/Sections/LandingPage/OurClientSection"));
const OurCultureSection = lazy(() => import("./AdminComponents/Sections/LandingPage/OurCultureSection"));
const OurCSRSection = lazy(() => import("./AdminComponents/Sections/LandingPage/OurCSRSection"));
const TestimonialSection = lazy(() => import("./AdminComponents/Sections/LandingPage/TestimonialSection"));
const MediaCoverageSection = lazy(() => import("./AdminComponents/Sections/LandingPage/MediaSection"));

// Our Core Page
const OurCoreAdminPage = lazy(() => import("./AdminComponents/Sections/OurCorePage/OurCorePage"));

// Products Pages
const CommercialVehiclesSection = lazy(() => import("./AdminComponents/Sections/ProductsPage/CommProductsPage"));
const PassengerVehiclesSection = lazy(() => import("./AdminComponents/Sections/ProductsPage/PassengerProductsPage"));

// Careers Page
const CareersAdminPage = lazy(() => import("./AdminComponents/Sections/CareersPage/CareersPage"));

// About Us Pages
const OurStoryPage = lazy(() => import("./AdminComponents/Sections/AboutUsPage/OurStoryPage"));
const LeadershipPage = lazy(() => import("./AdminComponents/Sections/AboutUsPage/LeadershipPage"));
const EventsAdminPage = lazy(() => import("./AdminComponents/Sections/AboutUsPage/EventsPage"));
const CSRPageSection = lazy(() => import("./AdminComponents/Sections/AboutUsPage/CSRPage"));
const AchievementsPage = lazy(() => import("./AdminComponents/Sections/AboutUsPage/AchievementPage"));

// Contact Us Page
const ContactSubmissionsPage = lazy(() => import("./AdminComponents/Sections/ContactUs/ContactSubmissionsPage.jsx"));

function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigation = useNavigationType();
  // Track & restore scroll positions reliably across client-side & back/forward navigation.
  useEffect(() => {
    const path = location.pathname;
    if (navigation === "POP") {
      const savedY = getSavedScrollPosition(path);
      if (savedY !== null) {
        requestAnimationFrame(() => window.scrollTo(0, savedY));
      }
    } else if (!location.hash) {
      window.scrollTo(0, 0);
    }

    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        saveScrollPosition(path, window.scrollY);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      saveScrollPosition(path, window.scrollY);
      window.removeEventListener("scroll", onScroll);
    };
  }, [location.key, location.pathname, location.hash, navigation]);


  // Update canonical URL on every route change
  useEffect(() => {
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute("href", `https://www.jaihindautotech.com${location.pathname}`);
    }
  }, [location.pathname]);

  // Access Redux state safely
  const isLoggedIn = useSelector((state) => state.auth?.isLoggedIn);
  const role = useSelector((state) => state.auth?.user?.userid?.role);

  // Hydrate state from localStorage on mount
  useEffect(() => {
    const auth = localStorage.getItem("auth");
    if (auth) {
      try {
        const parsed = JSON.parse(auth);
        if (parsed?.isLoggedIn && parsed?.user) {
          dispatch(login(parsed.user));
        }
      } catch (error) {
        console.error("Failed to parse auth from localStorage:", error);
        localStorage.removeItem("auth");
      }
    }
  }, [dispatch]);

  // Page tracking for analytics
  usePageTracking();

  return (
    <Suspense fallback={<p role="status" className="p-8">Loading…</p>}>
    <Routes>
      {/* ==================== PUBLIC WEBSITE ROUTES ==================== */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about-us/*" element={<AboutMain />} />
      <Route path="/about/teju-baghel" element={<TejuJourneyPage />} />
      <Route path="/about-us/teju-baghel" element={<Navigate to="/about/teju-baghel" replace />} />
      <Route path="/our-core" element={<OurCore />} />
      <Route path="/careers" element={<CareersPage />} />
      <Route path="/our-products/*" element={<ProductMain />} />

      {/* ==================== AUTH ROUTES ==================== */}
      <Route
        path="/login"
        element={
          !isLoggedIn ? (
            <Welcome />
          ) : (
            <Navigate to="/admin" replace />
          )
        }
      />
      <Route
        path="/forgot-password"
        element={
          !isLoggedIn ? (
            <ForgotPassword />
          ) : (
            <Navigate to="/admin" replace />
          )
        }
      />

      {/* ==================== ADMIN PANEL ROUTES ==================== */}
      <Route
        path="/admin/*"
        element={
          <ProtectedRoutes allowedRoles={["admin", "editor"]}>
            <AdminDashBoard />
          </ProtectedRoutes>
        }
      >
        {/* Dashboard */}
        <Route index element={<Dashboard />} />

        {/* Landing Page Sections */}
        <Route path="banner-slider" element={<BannerSliderSection />} />
        <Route path="group-companies" element={<GroupCompaniesSection />} />
        <Route path="our-strength" element={<OurStrengthSection />} />
        <Route path="landing-products" element={<LandingProductSection />} />
        <Route path="our-clients" element={<OurClientSection />} />
        <Route path="our-culture" element={<OurCultureSection />} />
        <Route path="csr-section" element={<OurCSRSection />} />
        <Route path="testimonials" element={<TestimonialSection />} />
        <Route path="media" element={<MediaCoverageSection />} />

        {/* Our Core Page */}
        <Route path="our-core-page" element={<OurCoreAdminPage />} />

        {/* Products Pages */}
        <Route path="commercial-vehicles" element={<CommercialVehiclesSection />} />
        <Route path="passenger-vehicles" element={<PassengerVehiclesSection />} />

        {/* Careers Page */}
        <Route path="careers" element={<CareersAdminPage />} />


        {/* About Us Pages */}
        <Route path="our-story" element={<OurStoryPage />} />
        <Route path="leadership" element={<LeadershipPage />} />
        <Route path="events" element={<EventsAdminPage />} />
        <Route path="csr" element={<CSRPageSection />} />
        <Route path="achievements" element={<AchievementsPage />} />

        {/* Contact Us Pages */}
        <Route path="contact-us" element={<ContactSubmissionsPage />} />

        {/* Settings (Admin Only) */}
        <Route path="settings" element={<UserManagementSection />} />

      </Route>

    </Routes>
    </Suspense>
  );
}

export default App;