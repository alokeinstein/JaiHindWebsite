import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

import { login } from "./Redux/authSlice.js";
import { ProtectedRoutes } from "./Utility/ProtectedRoute";
import { usePageTracking } from "./Utility/useAnalytics.js";

// ==================== PUBLIC WEBSITE IMPORTS ====================
import LandingPage from './Components/LandingPage';
import AboutMain from './Components/About Page/AboutMain';
import ProductMain from "./Components/Product Page/ProductMain";
import OurCore from './Components/Our Core/OurCore';
import CareersPage from './Components/Careers';

// ==================== ADMIN PANEL IMPORTS ====================
// Auth
import Welcome from "./AdminComponents/Welcome.jsx";
import ForgotPassword from './AdminComponents/ForgetPassword.jsx';

// Layout & Dashboard
import AdminDashBoard from "./AdminComponents/AdminDashboard/AdminDashboard";
import Dashboard from "./AdminComponents/MainComponents/Dashboard";
import UserManagementSection from "./AdminComponents/MainComponents/Settings";

// Landing Page Sections
import BannerSliderSection from "./AdminComponents/Sections/LandingPage/BannerSliderSection";
import GroupCompaniesSection from "./AdminComponents/Sections/LandingPage/GroupCompaniesSection";
import OurStrengthSection from "./AdminComponents/Sections/LandingPage/OurStrengthSection";
import LandingProductSection from "./AdminComponents/Sections/LandingPage/LandingProductSection";
import OurClientSection from "./AdminComponents/Sections/LandingPage/OurClientSection";
import OurCultureSection from "./AdminComponents/Sections/LandingPage/OurCultureSection";
import OurCSRSection from "./AdminComponents/Sections/LandingPage/OurCSRSection";
import TestimonialSection from "./AdminComponents/Sections/LandingPage/TestimonialSection";
import MediaCoverageSection from "./AdminComponents/Sections/LandingPage/MediaSection";

// Our Core Page
import OurCoreAdminPage from "./AdminComponents/Sections/OurCorePage/OurCorePage";

// Products Pages
import CommercialVehiclesSection from "./AdminComponents/Sections/ProductsPage/CommProductsPage";
import PassengerVehiclesSection from "./AdminComponents/Sections/ProductsPage/PassengerProductsPage";

// Careers Page
import CareersAdminPage from "./AdminComponents/Sections/CareersPage/CareersPage";

// About Us Pages
import OurStoryPage from "./AdminComponents/Sections/AboutUsPage/OurStoryPage";
import LeadershipPage from "./AdminComponents/Sections/AboutUsPage/LeadershipPage";
import EventsAdminPage from "./AdminComponents/Sections/AboutUsPage/EventsPage";
import CSRPageSection from "./AdminComponents/Sections/AboutUsPage/CSRPage";
import AchievementsPage from "./AdminComponents/Sections/AboutUsPage/AchievementPage";

// Contact Us Page
import ContactSubmissionsPage from "./AdminComponents/Sections/ContactUs/ContactSubmissionsPage.jsx";

function App() {
  const dispatch = useDispatch();
  const location = useLocation();
  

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
    <Routes>
      {/* ==================== PUBLIC WEBSITE ROUTES ==================== */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/about-us/*" element={<AboutMain />} />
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
  );
}

export default App;