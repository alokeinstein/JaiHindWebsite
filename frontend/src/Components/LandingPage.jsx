import { useEffect } from "react";
import Header from "./Header";
import BannerSlider from "./Landing Page/BannerSlider";
import GroupCompanies from "./Landing Page/GroupCompanies";
import OurStrength from "./Landing Page/OurStrengthPage";
import OurProducts from "./Landing Page/OurProducts";
import OurClient from "./Landing Page/OurClients";
import OurCulture from "./Landing Page/OurCulture";
import CSRSection from "./Landing Page/CSRLanding";
import TestimonialModal from "./Landing Page/TestimonialsModal";
import MediaPage from "./Landing Page/MediaPage";
import Footer from "./Footer";

export default function HomePage() {
  useEffect(() => {
    document.title = "Jai Hind Auto Tech Industries | Commercial, Passenger & Agro Vehicles";
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", "Jai Hind Auto Tech Industries – leading distributor of commercial, passenger and agro vehicles across India. Explore products, leadership, careers and CSR initiatives.");
  }, []);

  return (
    <div>
      <Header />
      <BannerSlider />
      <GroupCompanies />
      <OurStrength />
      <OurProducts />
      <OurClient />
      <OurCulture />
      <CSRSection />
      <TestimonialModal />
      <MediaPage />
      <Footer />
    </div>
  );
}
