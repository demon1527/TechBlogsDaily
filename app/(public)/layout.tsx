import Header from "../components/Header";
import Footer from "../components/Footer";
import ScrollReveal from "../components/ScrollReveal";
import ScrollToTop from "../components/ScrollToTop";
import SiteSettingsProvider from "../components/SiteSettingsProvider";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SiteSettingsProvider>
      <Header />
      {children}
      <Footer />
      <ScrollReveal />
      <ScrollToTop />
    </SiteSettingsProvider>
  );
}
