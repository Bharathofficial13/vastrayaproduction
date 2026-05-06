import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import NewArrivals from "@/components/NewArrivals";
import BestSellers from "@/components/BestSellers";
import WhyChooseUs from "@/components/WhyChooseUs";
import OurOutfits from "@/components/OurOutfits";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <HeroSection />
      <NewArrivals />
      <BestSellers />
      <WhyChooseUs />
      <OurOutfits />
      <ContactSection />
      <Footer />
    </div>
  );
};

export default Index;
